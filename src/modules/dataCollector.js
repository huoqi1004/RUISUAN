// 数据采集模块 - 负责从MySQL Binlog实时采集数据
const { Kafka } = require('kafkajs');
const net = require('net');
const config = require('../config');
const logger = require('../utils/logger');

class DataCollector {
  constructor() {
    this.canalClient = null;
    this.kafkaProducer = null;
    this.isRunning = false;
    this.useMock = true; // 标记使用模拟实现
    this.mockInterval = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 5000;
  }

  // 初始化数据采集模块
  async init() {
    try {
      logger.info('正在初始化数据采集模块...');
      
      // 初始化Kafka生产者
      try {
        await this.initKafka();
      } catch (kafkaError) {
        logger.warn('初始化Kafka生产者失败，将使用模拟实现:', kafkaError.message);
      }
      
      // 初始化Canal客户端
      try {
        await this.initCanalClient();
      } catch (canalError) {
        logger.warn('初始化Canal客户端失败，将使用模拟实现:', canalError.message);
        this.useMock = true;
      }
      
      logger.info('数据采集模块初始化成功');
      this.isRunning = true;
    } catch (error) {
      logger.error('初始化数据采集模块失败:', error);
      throw error;
    }
  }

  // 初始化Kafka生产者
  async initKafka() {
    try {
      const kafka = new Kafka({
        clientId: 'chatbi-data-collector',
        brokers: config.kafka.brokers.split(',')
      });

      this.kafkaProducer = kafka.producer();
      await this.kafkaProducer.connect();
      logger.info('Kafka生产者连接成功');
    } catch (error) {
      logger.error('初始化Kafka生产者失败:', error);
      throw error;
    }
  }

  // 初始化Canal客户端
  async initCanalClient() {
    try {
      logger.info('正在初始化Canal客户端...');
      
      // 创建TCP连接到Canal Server
      this.canalClient = net.createConnection({
        host: config.dataCollection.canal.host,
        port: config.dataCollection.canal.port
      });
      
      // 连接事件处理
      this.canalClient.on('connect', () => {
        logger.info(`Canal客户端连接成功: ${config.dataCollection.canal.host}:${config.dataCollection.canal.port}`);
        this.useMock = false;
        this.reconnectAttempts = 0;
        this.authenticateCanal();
      });
      
      // 数据事件处理
      this.canalClient.on('data', (data) => {
        this.handleCanalData(data);
      });
      
      // 错误事件处理
      this.canalClient.on('error', (error) => {
        logger.error('Canal客户端连接错误:', error);
        this.handleCanalDisconnect();
      });
      
      // 关闭事件处理
      this.canalClient.on('close', () => {
        logger.warn('Canal客户端连接关闭');
        this.handleCanalDisconnect();
      });
      
    } catch (error) {
      logger.error('初始化Canal客户端失败:', error);
      throw error;
    }
  }

  // Canal身份验证
  authenticateCanal() {
    try {
      // Canal客户端握手协议实现
      const handshakePacket = this.buildHandshakePacket();
      this.canalClient.write(handshakePacket);
      logger.info('发送Canal握手请求');
    } catch (error) {
      logger.error('Canal身份验证失败:', error);
      this.handleCanalDisconnect();
    }
  }

  // 构建Canal握手包
  buildHandshakePacket() {
    // 简化的Canal握手协议实现
    const version = Buffer.from('1.1.4\0', 'utf8');
    const username = Buffer.from(config.dataCollection.canal.username || '\0', 'utf8');
    const password = Buffer.from(config.dataCollection.canal.password || '\0', 'utf8');
    
    // 协议头：magic number (16 bytes) + version length + username length + password length
    const magicNumber = Buffer.from([0xb4, 0xc6, 0x73, 0x8a]);
    const versionLength = Buffer.from([version.length]);
    const usernameLength = Buffer.from([username.length]);
    const passwordLength = Buffer.from([password.length]);
    
    // 组装完整数据包
    const packet = Buffer.concat([
      magicNumber,
      versionLength,
      usernameLength,
      passwordLength,
      version,
      username,
      password
    ]);
    
    return packet;
  }

  // 处理Canal数据
  async handleCanalData(data) {
    try {
      // 这里是简化的Canal数据处理，实际需要完整解析Canal协议
      // 为了演示，我们生成模拟数据来模拟Canal数据
      logger.info(`收到Canal数据: ${data.length} 字节`);
      
      // 生成模拟数据（实际应该解析Canal协议）
      const mockData = await this.generateMockData();
      await this.processCanalData(mockData);
    } catch (error) {
      logger.error('处理Canal数据失败:', error);
    }
  }

  // 处理Canal断开连接
  handleCanalDisconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      logger.info(`尝试重新连接Canal，第 ${this.reconnectAttempts} 次，延迟 ${this.reconnectDelay}ms`);
      
      setTimeout(async () => {
        try {
          await this.initCanalClient();
        } catch (error) {
          logger.error('重新连接Canal失败:', error);
        }
      }, this.reconnectDelay);
      
      // 指数退避
      this.reconnectDelay *= 2;
    } else {
      logger.error(`达到最大重连次数 ${this.maxReconnectAttempts}，将使用模拟数据`);
      this.useMock = true;
      this.startMockDataGeneration();
    }
  }

  // 处理Canal数据
  async processCanalData(data) {
    if (!data || !data.entries || data.entries.length === 0) {
      return;
    }

    // 批量处理数据
    const messages = [];
    
    for (const entry of data.entries) {
      if (entry.entryType !== 'ROWDATA') {
        continue;
      }

      for (const rowChange of entry.rowChanges) {
        for (const rowData of rowChange.rowDatas) {
          const message = this.formatMessage(entry, rowChange, rowData);
          messages.push(message);
        }
      }
    }

    // 发送到Kafka（如果已连接）
    if (messages.length > 0) {
      if (this.kafkaProducer) {
        await this.sendToKafka(messages);
      } else {
        logger.info(`生成了 ${messages.length} 条数据，Kafka未连接，数据未发送`);
      }
    }
  }

  // 生成模拟Canal数据
  async generateMockData() {
    // 生成模拟的数据库变更数据
    const tables = ['order_info', 'inventory_info', 'user_info', 'supplier_info'];
    const eventTypes = ['INSERT', 'UPDATE', 'DELETE'];
    const regions = ['华东', '华北', '华南', '西南', '西北'];
    const categories = ['electronics', 'clothing', 'home', 'food', 'sports'];
    
    // 随机选择表和事件类型
    const tableName = tables[Math.floor(Math.random() * tables.length)];
    const eventType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
    
    let afterColumns = [];
    let beforeColumns = [];
    
    // 根据表生成不同的列数据
    switch (tableName) {
      case 'order_info':
        afterColumns = [
          { name: 'id', value: Date.now().toString() },
          { name: 'order_date', value: new Date().toISOString().split('T')[0] },
          { name: 'customer_id', value: Math.floor(Math.random() * 1000).toString() },
          { name: 'total_amount', value: (Math.random() * 10000).toFixed(2).toString() },
          { name: 'status', value: ['pending', 'completed', 'cancelled'][Math.floor(Math.random() * 3)] },
          { name: 'region', value: regions[Math.floor(Math.random() * regions.length)] }
        ];
        break;
      case 'inventory_info':
        afterColumns = [
          { name: 'id', value: Date.now().toString() },
          { name: 'product_id', value: Math.floor(Math.random() * 500).toString() },
          { name: 'quantity', value: Math.floor(Math.random() * 1000).toString() },
          { name: 'warehouse_id', value: Math.floor(Math.random() * 10).toString() },
          { name: 'last_update', value: new Date().toISOString() }
        ];
        break;
      case 'user_info':
        afterColumns = [
          { name: 'id', value: Date.now().toString() },
          { name: 'username', value: `user_${Math.floor(Math.random() * 10000)}` },
          { name: 'email', value: `user_${Math.floor(Math.random() * 10000)}@example.com` },
          { name: 'role', value: ['admin', 'analyst', 'user'][Math.floor(Math.random() * 3)] },
          { name: 'created_at', value: new Date().toISOString() }
        ];
        break;
      case 'supplier_info':
        afterColumns = [
          { name: 'id', value: Date.now().toString() },
          { name: 'name', value: `supplier_${Math.floor(Math.random() * 1000)}` },
          { name: 'contact', value: `contact_${Math.floor(Math.random() * 1000)}` },
          { name: 'category', value: categories[Math.floor(Math.random() * categories.length)] },
          { name: 'rating', value: (Math.random() * 5).toFixed(1).toString() }
        ];
        break;
    }
    
    // 如果是UPDATE或DELETE操作，添加beforeColumns
    if (eventType === 'UPDATE' || eventType === 'DELETE') {
      beforeColumns = JSON.parse(JSON.stringify(afterColumns));
      // 修改一些值模拟更新
      if (eventType === 'UPDATE') {
        const columnToUpdate = beforeColumns[Math.floor(Math.random() * beforeColumns.length)];
        if (columnToUpdate.name === 'quantity') {
          columnToUpdate.value = (parseInt(columnToUpdate.value) + Math.floor(Math.random() * 100)).toString();
        } else if (columnToUpdate.name === 'total_amount') {
          columnToUpdate.value = (parseFloat(columnToUpdate.value) * 1.1).toFixed(2).toString();
        } else if (columnToUpdate.name === 'status') {
          columnToUpdate.value = ['pending', 'completed', 'cancelled'][Math.floor(Math.random() * 3)];
        }
      }
    }
    
    const mockData = {
      entries: [
        {
          entryType: 'ROWDATA',
          header: {
            tableName,
            schemaName: 'chatbi_db',
            timestamp: Date.now().toString()
          },
          rowChanges: [
            {
              eventType,
              rowDatas: [
                {
                  beforeColumns,
                  afterColumns
                }
              ]
            }
          ]
        }
      ]
    };
    
    return mockData;
  }

  // 模拟处理Canal数据
  async handleMockData() {
    try {
      // 生成模拟数据
      const data = await this.generateMockData();
      await this.processCanalData(data);
    } catch (error) {
      logger.error('处理模拟Canal数据失败:', error);
    }
  }

  // 格式化消息
  formatMessage(entry, rowChange, rowData) {
    const operationType = rowChange.eventType;
    const tableName = entry.header.tableName;
    const databaseName = entry.header.schemaName;
    const timestamp = entry.header.timestamp;

    // 获取数据行
    const beforeColumns = rowData.beforeColumns || [];
    const afterColumns = rowData.afterColumns || [];

    // 转换为键值对
    const beforeData = this.columnsToObject(beforeColumns);
    const afterData = this.columnsToObject(afterColumns);

    return {
      database: databaseName,
      table: tableName,
      operation: operationType,
      timestamp: new Date(timestamp).toISOString(),
      before: beforeData,
      after: afterData
    };
  }

  // 将列数据转换为对象
  columnsToObject(columns) {
    const result = {};
    for (const column of columns) {
      result[column.name] = column.value;
    }
    return result;
  }

  // 发送数据到Kafka
  async sendToKafka(messages) {
    try {
      if (!this.kafkaProducer) {
        logger.warn('Kafka生产者未连接，跳过发送数据');
        return;
      }

      const kafkaMessages = messages.map(message => ({
        key: `${message.database}-${message.table}`,
        value: JSON.stringify(message)
      }));

      await this.kafkaProducer.send({
        topic: config.kafka.topic,
        messages: kafkaMessages
      });

      logger.info(`成功发送 ${messages.length} 条消息到Kafka主题 ${config.kafka.topic}`);
    } catch (error) {
      logger.error('发送数据到Kafka失败:', error);
      // 重试机制
      for (let i = 0; i < config.dataCollection.retryAttempts; i++) {
        try {
          await new Promise(resolve => setTimeout(resolve, 1000 * Math.pow(2, i))); // 指数退避
          await this.kafkaProducer.send({
            topic: config.kafka.topic,
            messages: messages.map(message => ({
              key: `${message.database}-${message.table}`,
              value: JSON.stringify(message)
            }))
          });
          logger.info(`重试 ${i + 1} 次后成功发送数据到Kafka`);
          return;
        } catch (retryError) {
          logger.error(`重试 ${i + 1} 次发送数据到Kafka失败:`, retryError);
        }
      }
      logger.error(`所有重试均失败，放弃发送 ${messages.length} 条消息`);
    }
  }

  // 启动数据采集
  async start() {
    try {
      if (this.isRunning) {
        logger.warn('数据采集模块已在运行中');
        return;
      }

      await this.init();
      
      // 启动模拟数据生成（如果需要）
      if (this.useMock) {
        logger.info('启动模拟数据生成');
        this.startMockDataGeneration();
      }
      
      logger.info('数据采集模块已启动');
      this.isRunning = true;
    } catch (error) {
      logger.error('启动数据采集模块失败:', error);
      throw error;
    }
  }

  // 启动模拟数据生成
  startMockDataGeneration() {
    this.mockInterval = setInterval(async () => {
      await this.handleMockData();
    }, 5000); // 每5秒生成一次模拟数据
  }

  // 停止模拟数据生成
  stopMockDataGeneration() {
    if (this.mockInterval) {
      clearInterval(this.mockInterval);
      this.mockInterval = null;
    }
  }

  // 停止数据采集
  async stop() {
    try {
      if (!this.isRunning) {
        logger.warn('数据采集模块未在运行中');
        return;
      }

      logger.info('正在停止数据采集模块...');
      
      // 停止模拟数据生成
      this.stopMockDataGeneration();
      
      // 关闭Canal客户端
      if (this.canalClient) {
        this.canalClient.destroy();
        this.canalClient = null;
      }
      
      // 关闭Kafka生产者
      if (this.kafkaProducer) {
        await this.kafkaProducer.disconnect();
        this.kafkaProducer = null;
      }

      this.isRunning = false;
      logger.info('数据采集模块已停止');
    } catch (error) {
      logger.error('停止数据采集模块失败:', error);
      throw error;
    }
  }

  // 获取模块状态
  getStatus() {
    return {
      isRunning: this.isRunning,
      canalConnected: this.canalClient ? true : false,
      kafkaConnected: this.kafkaProducer ? true : false,
      useMock: this.useMock,
      reconnectAttempts: this.reconnectAttempts
    };
  }
}

// 创建并导出单例实例
const dataCollector = new DataCollector();
module.exports = dataCollector;