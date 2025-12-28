// 缓存模块单元测试
const { expect } = require('chai');
const sinon = require('sinon');
const cacheModule = require('../../src/modules/cache');

// 模拟Redis客户端
const mockRedisClient = {
    get: sinon.stub(),
    set: sinon.stub(),
    del: sinon.stub(),
    flushAll: sinon.stub(),
    quit: sinon.stub(),
    on: sinon.stub()
};

describe('CacheModule', () => {
    // 在每个测试之前重置缓存模块状态
    beforeEach(() => {
        // 重置所有模拟
        sinon.restore();
        // 重置缓存模块状态
        cacheModule.client = null;
        cacheModule.isConnected = false;
    });

    describe('generateKey', () => {
        it('should generate a valid cache key', () => {
            const prefix = 'test-prefix';
            const params = { id: 1, name: 'test' };
            const key = cacheModule.generateKey(prefix, params);
            
            expect(key).to.be.a('string');
            expect(key).to.include(prefix);
            expect(key).to.include('eyJpZCI6MSwibmFtZSI6InRlc3QifQ==');
        });

        it('should generate the same key for identical parameters', () => {
            const prefix = 'test-prefix';
            const params1 = { id: 1, name: 'test' };
            const params2 = { id: 1, name: 'test' };
            
            const key1 = cacheModule.generateKey(prefix, params1);
            const key2 = cacheModule.generateKey(prefix, params2);
            
            expect(key1).to.equal(key2);
        });

        it('should generate different keys for different parameters', () => {
            const prefix = 'test-prefix';
            const params1 = { id: 1, name: 'test' };
            const params2 = { id: 2, name: 'test' };
            
            const key1 = cacheModule.generateKey(prefix, params1);
            const key2 = cacheModule.generateKey(prefix, params2);
            
            expect(key1).to.not.equal(key2);
        });
    });

    describe('set and get', () => {
        it('should not set cache if not connected', async () => {
            await cacheModule.set('test-key', 'test-value');
            // 如果未连接，set方法应该直接返回，不会调用Redis客户端
            expect(cacheModule.client).to.be.null;
        });

        it('should not get cache if not connected', async () => {
            const result = await cacheModule.get('test-key');
            // 如果未连接，get方法应该返回null
            expect(result).to.be.null;
        });
    });

    describe('del', () => {
        it('should not delete cache if not connected', async () => {
            await cacheModule.del('test-key');
            // 如果未连接，del方法应该直接返回，不会调用Redis客户端
            expect(cacheModule.client).to.be.null;
        });
    });

    describe('flushAll', () => {
        it('should not flush cache if not connected', async () => {
            await cacheModule.flushAll();
            // 如果未连接，flushAll方法应该直接返回，不会调用Redis客户端
            expect(cacheModule.client).to.be.null;
        });
    });

    describe('close', () => {
        it('should not close connection if not connected', async () => {
            await cacheModule.close();
            // 如果未连接，close方法应该直接返回，不会调用Redis客户端
            expect(cacheModule.client).to.be.null;
        });
    });
});

// 运行测试
if (require.main === module) {
    require('mocha/bin/mocha')(__filename);
}