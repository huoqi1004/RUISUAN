// 日志工具模块
const winston = require('winston');
require('winston-daily-rotate-file');
const config = require('../config');

// 创建日志记录器
const logger = winston.createLogger({
  level: config.logging.level,
  format: winston.format.combine(
    winston.format.timestamp({
      format: 'YYYY-MM-DD HH:mm:ss'
    }),
    winston.format.json()
  ),
  defaultMeta: { service: 'chatbi-system' },
  transports: [
    // 控制台输出
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    }),
    // 每日滚动文件输出
    new winston.transports.DailyRotateFile({
      filename: `${config.logging.filePath}-%DATE%.log`,
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: config.logging.maxSize,
      maxFiles: config.logging.maxFiles
    })
  ]
});

// 导出日志记录器
module.exports = logger;
