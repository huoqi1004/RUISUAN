// AI分析模块
const { OpenAI } = require('openai');
const config = require('../config');
const logger = require('../utils/logger');

class AIModule {
    constructor() {
        this.client = null;
        this.provider = config.ai.provider;
        this.model = 'deepseek-reasoner'; // 默认模型
    }

    // 初始化AI客户端
    async init(aiModel = 'deepseek-reasoner') {
        if (config.ai.apiKey) {
            this.client = new OpenAI({
                apiKey: this.provider === 'deepseek' ? config.ai.deepseek.apiKey : config.ai.openai.apiKey,
                baseURL: this.provider === 'deepseek' ? config.ai.deepseek.apiBase : config.ai.openai.apiBase
            });
            this.model = aiModel;
            logger.info(`AI客户端初始化成功，提供商: ${this.provider}，模型: ${this.model}`);
        } else {
            logger.warn('AI API密钥未配置，将使用模拟分析结果');
        }
    }

    // 智能分析
    async analyze(query, data, aiModel = null) {
        try {
            if (!this.client) {
                logger.warn('AI客户端未初始化，使用模拟分析结果');
                // 返回模拟AI分析结果
                return this.getMockAnalysis(query, data);
            }
            
            // 使用指定模型或默认模型
            const model = aiModel || this.model || 'deepseek-reasoner';
            
            // 使用AI进行智能分析
            const completion = await this.client.chat.completions.create({
                model: model,
                messages: [
                    {
                        role: 'system',
                        content: '您是一位资深的数据分析师，擅长从复杂数据中提取有价值的洞察。请根据提供的数据和用户问题，提供深入、具体、有针对性的分析结果。\n\n分析要求：\n1. 结合数据具体数值进行分析，避免空泛描述\n2. 针对不同指标提供具体的趋势分析和建议\n3. 识别数据中的异常点或值得关注的模式\n4. 提供可执行的业务建议\n5. 保持语言简洁明了，避免过于技术化的术语\n6. 根据用户问题的复杂度调整分析深度\n7. 对于简单的问候，保持友好但专业的回应'
                    },
                    {
                        role: 'user',
                        content: `数据: ${JSON.stringify(data, null, 2)}\n\n问题: ${query}\n\n请根据上述要求提供详细的数据分析结果和建议。`
                    }
                ],
                temperature: 0.8, // 提高温度，增加回复的多样性
                max_tokens: 1500 // 增加最大 tokens，允许更详细的回复
            });
            
            logger.info(`AI分析成功，使用模型: ${model}`);
            return {
                result: completion.choices[0].message.content,
                isMock: false,
                provider: this.provider,
                model: model
            };
        } catch (error) {
            logger.error('AI分析失败:', error.message);
            // 返回模拟分析结果作为回退
            return {
                ...this.getMockAnalysis(query, data),
                error: error.message
            };
        }
    }

    // 解析自然语言指令
    async parseCommand(command, aiModel = null) {
        try {
            if (!this.client) {
                // 返回模拟解析结果
                return this.getMockCommandParsing(command);
            }
            
            // 使用指定模型或默认模型
            const model = aiModel || this.model || 'deepseek-reasoner';
            
            // 使用AI解析自然语言指令
            const completion = await this.client.chat.completions.create({
                model: model,
                messages: [
                    {
                        role: 'system',
                        content: `您是一个商业智能系统的自然语言指令解析器。请将用户的自然语言指令解析为系统可理解的JSON格式。

输出格式要求：
{
  "type": "analyze", // 分析类型：analyze, filter, compare, predict等
  "metric": "sales", // 指标：sales, inventory_turnover, conversion_rate等
  "timeRange": { // 时间范围
    "start": "2024-01-01",
    "end": "2024-12-31"
  },
  "dimensions": ["region", "category"], // 分析维度
  "filters": { // 过滤条件
    "region": ["华东", "华北"],
    "category": ["electronics"]
  },
  "algorithm": "trend", // 分析算法：trend, prediction, multi-dimension, clustering等
  "params": { // 算法参数
    "forecastDays": 30
  }
}

如果指令中缺少某些信息，请使用合理的默认值或null。
如果无法解析指令，请返回错误信息。`
                    },
                    {
                        role: 'user',
                        content: `请解析以下自然语言指令：${command}`
                    }
                ],
                temperature: 0.3,
                response_format: { type: "json_object" }
            });
            
            const parsedResult = JSON.parse(completion.choices[0].message.content);
            return {
                success: true,
                parsedCommand: parsedResult,
                originalCommand: command,
                isMock: false,
                provider: this.provider,
                model: model
            };
        } catch (error) {
            logger.error('NLP指令解析失败:', error.message);
            // 返回模拟解析结果作为回退
            return {
                ...this.getMockCommandParsing(command),
                error: error.message
            };
        }
    }

    // 模拟AI分析结果
    getMockAnalysis(query, data) {
        const lowerQuery = query.toLowerCase();
        let result = '';
        
        if (lowerQuery.includes('销售') || lowerQuery.includes('营收')) {
            result = '基于您提供的销售数据，我们发现销售额呈现持续增长趋势。最近几个月的增长率稳定在10%-15%之间，表明业务发展良好。建议继续关注市场动态，优化产品结构，以保持增长势头。';
        } else if (lowerQuery.includes('用户') || lowerQuery.includes('活跃')) {
            result = '根据用户数据分析，月活用户数持续增长，用户留存率稳定在较高水平。次日留存率超过85%，7日留存率超过65%，30日留存率超过40%，说明产品具有较强的用户粘性。建议进一步优化用户体验，提升用户生命周期价值。';
        } else if (lowerQuery.includes('趋势') || lowerQuery.includes('预测')) {
            result = '基于历史数据和趋势分析，预计未来几个月销售额和用户数将继续保持增长态势。建议提前做好资源规划，以应对可能的业务增长。';
        } else {
            result = '基于您提供的数据，我们发现业务整体表现良好，各项指标均呈现积极趋势。建议继续监控关键指标，及时调整业务策略，以实现持续增长。';
        }
        
        return {
            result: result,
            isMock: true,
            provider: this.provider
        };
    }

    // 模拟指令解析结果
    getMockCommandParsing(command) {
        const lowerCommand = command.toLowerCase();
        
        // 检测指令类型和关键参数
        let type = 'analyze';
        let metric = 'sales';
        let algorithm = 'trend';
        let dimensions = ['region', 'category'];
        let filters = {};
        let params = {};
        
        // 检测时间范围
        const now = new Date();
        const endDate = now.toISOString().split('T')[0];
        const startDate = new Date(now.setMonth(now.getMonth() - 1)).toISOString().split('T')[0];
        
        const timeRange = {
            start: startDate,
            end: endDate
        };
        
        // 检测指标
        if (lowerCommand.includes('库存')) {
            metric = 'inventory_turnover';
        } else if (lowerCommand.includes('转化') || lowerCommand.includes('成交')) {
            metric = 'conversion_rate';
        } else if (lowerCommand.includes('流量')) {
            metric = 'traffic';
        }
        
        // 检测算法
        if (lowerCommand.includes('预测')) {
            algorithm = 'prediction';
            params.forecastDays = 30;
        } else if (lowerCommand.includes('对比') || lowerCommand.includes('维度')) {
            algorithm = 'multi-dimension';
        } else if (lowerCommand.includes('聚类') || lowerCommand.includes('分类')) {
            algorithm = 'clustering';
            params.k = 5;
        }
        
        // 检测区域过滤
        if (lowerCommand.includes('华东')) {
            filters.region = ['华东'];
        } else if (lowerCommand.includes('华北')) {
            filters.region = ['华北'];
        } else if (lowerCommand.includes('华南')) {
            filters.region = ['华南'];
        }
        
        // 检测品类过滤
        if (lowerCommand.includes('电子')) {
            filters.category = ['electronics'];
        } else if (lowerCommand.includes('服装')) {
            filters.category = ['clothing'];
        }
        
        return {
            success: true,
            parsedCommand: {
                type,
                metric,
                timeRange,
                dimensions,
                filters,
                algorithm,
                params
            },
            originalCommand: command,
            isMock: true,
            provider: this.provider
        };
    }

    // 生成指令建议
    async generateCommandSuggestions(prefix) {
        const suggestions = [
            '分析华东地区最近30天销售额趋势',
            '预测未来60天华南地区库存周转率',
            '对比不同品类的成交转化率',
            '对用户进行聚类分析',
            '分析华北地区电子品类的销售数据'
        ];
        
        // 根据前缀过滤建议
        if (prefix) {
            return suggestions.filter(suggestion => 
                suggestion.toLowerCase().startsWith(prefix.toLowerCase())
            );
        }
        
        return suggestions;
    }

    // 切换AI提供商
    switchProvider(provider) {
        if (provider === 'deepseek' || provider === 'openai') {
            this.provider = provider;
            this.init();
            return true;
        }
        return false;
    }
}

// 导出单例实例
const aiModule = new AIModule();
module.exports = aiModule;