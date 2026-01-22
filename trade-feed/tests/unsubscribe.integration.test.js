const { createServer } = require('http');
const { Server } = require('socket.io');
const Client = require('socket.io-client');
const { SUBSCRIBE, UNSUBSCRIBE, PUBLISH } = require('../constants');

describe('Unsubscribe Functionality Integration Tests', () => {
  let io, serverSocket, clientSocket, httpServer;
  const TEST_PORT = 18087;

  beforeAll((done) => {
    httpServer = createServer();
    io = new Server(httpServer, {
      cors: {
        origin: "*",
        methods: ["GET", "POST"]
      }
    });

    io.on('connection', (socket) => {
      serverSocket = socket;
      
      socket.on(SUBSCRIBE, (topic) => {
        socket.join(topic);
        io.sockets.in([topic, "/*"]).emit(PUBLISH, {
          type: 'message',
          from: 'System',
          topic: topic,
          payload: { message: `New Joiner ${socket.id} to topic ${topic}` }
        });
      });

      socket.on(UNSUBSCRIBE, (topic) => {
        io.sockets.in([topic, "/*"]).emit(PUBLISH, {
          type: 'message',
          from: 'System',
          topic: topic,
          payload: { message: `${socket.id} has left ${topic}` }
        });
        socket.leave(topic);
      });

      socket.on(PUBLISH, (data) => {
        const message = {
          type: data.type || 'message',
          from: socket.id,
          topic: data.topic,
          date: new Date().getTime(),
          payload: data.payload
        };
        io.sockets.in([data.topic, "/*"]).emit(PUBLISH, message);
      });
    });

    httpServer.listen(TEST_PORT, () => {
      clientSocket = Client(`http://localhost:${TEST_PORT}`);
      clientSocket.on('connect', done);
    });
  });

  afterAll(() => {
    io.close();
    clientSocket.close();
    httpServer.close();
  });

  describe('Basic unsubscribe functionality', () => {
    it('should allow client to unsubscribe from a topic', (done) => {
      const testTopic = '/accounts/123/trades';
      
      clientSocket.emit(SUBSCRIBE, testTopic);
      
      setTimeout(() => {
        clientSocket.emit(UNSUBSCRIBE, testTopic);
        
        setTimeout(() => {
          expect(serverSocket.rooms.has(testTopic)).toBe(false);
          done();
        }, 100);
      }, 100);
    });

    it('should stop receiving messages after unsubscribing', (done) => {
      const testTopic = '/accounts/456/trades';
      const messagesReceived = [];
      
      const messageHandler = (data) => {
        if (data.topic === testTopic && data.from !== 'System') {
          messagesReceived.push(data);
        }
      };
      
      clientSocket.on(PUBLISH, messageHandler);
      clientSocket.emit(SUBSCRIBE, testTopic);
      
      setTimeout(() => {
        clientSocket.emit(UNSUBSCRIBE, testTopic);
        
        setTimeout(() => {
          const messageCountBeforePublish = messagesReceived.length;
          
          io.sockets.in(testTopic).emit(PUBLISH, {
            type: 'trade',
            from: 'Server',
            topic: testTopic,
            payload: { trade: 'test-trade' }
          });
          
          setTimeout(() => {
            expect(messagesReceived.length).toBe(messageCountBeforePublish);
            clientSocket.off(PUBLISH, messageHandler);
            done();
          }, 100);
        }, 100);
      }, 100);
    });
  });

  describe('Account switching scenario', () => {
    it('should only receive messages from current account after switching', (done) => {
      const accountA = '/accounts/A/trades';
      const accountB = '/accounts/B/trades';
      const messagesReceived = [];
      
      const messageHandler = (data) => {
        if (data.from !== 'System') {
          messagesReceived.push(data);
        }
      };
      
      clientSocket.on(PUBLISH, messageHandler);
      
      clientSocket.emit(SUBSCRIBE, accountA);
      
      setTimeout(() => {
        clientSocket.emit(UNSUBSCRIBE, accountA);
        clientSocket.emit(SUBSCRIBE, accountB);
        
        setTimeout(() => {
          io.sockets.in(accountA).emit(PUBLISH, {
            type: 'trade',
            from: 'Server',
            topic: accountA,
            payload: { account: 'A', trade: 'should-not-receive' }
          });
          
          io.sockets.in(accountB).emit(PUBLISH, {
            type: 'trade',
            from: 'Server',
            topic: accountB,
            payload: { account: 'B', trade: 'should-receive' }
          });
          
          setTimeout(() => {
            const accountAMessages = messagesReceived.filter(m => m.topic === accountA);
            const accountBMessages = messagesReceived.filter(m => m.topic === accountB);
            
            expect(accountAMessages.length).toBe(0);
            expect(accountBMessages.length).toBeGreaterThan(0);
            
            clientSocket.off(PUBLISH, messageHandler);
            clientSocket.emit(UNSUBSCRIBE, accountB);
            done();
          }, 100);
        }, 100);
      }, 100);
    });

    it('should not accumulate subscriptions when switching multiple accounts', (done) => {
      const accounts = [
        '/accounts/1/trades',
        '/accounts/2/trades',
        '/accounts/3/trades'
      ];
      
      clientSocket.emit(SUBSCRIBE, accounts[0]);
      
      setTimeout(() => {
        clientSocket.emit(UNSUBSCRIBE, accounts[0]);
        clientSocket.emit(SUBSCRIBE, accounts[1]);
        
        setTimeout(() => {
          clientSocket.emit(UNSUBSCRIBE, accounts[1]);
          clientSocket.emit(SUBSCRIBE, accounts[2]);
          
          setTimeout(() => {
            expect(serverSocket.rooms.has(accounts[0])).toBe(false);
            expect(serverSocket.rooms.has(accounts[1])).toBe(false);
            expect(serverSocket.rooms.has(accounts[2])).toBe(true);
            
            clientSocket.emit(UNSUBSCRIBE, accounts[2]);
            done();
          }, 100);
        }, 100);
      }, 100);
    });
  });

  describe('Multiple topic subscriptions', () => {
    it('should handle unsubscribing from trades while staying subscribed to positions', (done) => {
      const tradesTopic = '/accounts/789/trades';
      const positionsTopic = '/accounts/789/positions';
      
      clientSocket.emit(SUBSCRIBE, tradesTopic);
      clientSocket.emit(SUBSCRIBE, positionsTopic);
      
      setTimeout(() => {
        clientSocket.emit(UNSUBSCRIBE, tradesTopic);
        
        setTimeout(() => {
          expect(serverSocket.rooms.has(tradesTopic)).toBe(false);
          expect(serverSocket.rooms.has(positionsTopic)).toBe(true);
          
          clientSocket.emit(UNSUBSCRIBE, positionsTopic);
          done();
        }, 100);
      }, 100);
    });
  });

  describe('Event name matching', () => {
    it('should respond to "unsubscribe" event (correct spelling)', (done) => {
      const testTopic = '/test/correct-spelling';
      
      clientSocket.emit(SUBSCRIBE, testTopic);
      
      setTimeout(() => {
        clientSocket.emit('unsubscribe', testTopic);
        
        setTimeout(() => {
          expect(serverSocket.rooms.has(testTopic)).toBe(false);
          done();
        }, 100);
      }, 100);
    });

    it('should NOT respond to "unusbscribe" event (typo)', (done) => {
      const testTopic = '/test/typo-spelling';
      
      clientSocket.emit(SUBSCRIBE, testTopic);
      
      setTimeout(() => {
        clientSocket.emit('unusbscribe', testTopic);
        
        setTimeout(() => {
          expect(serverSocket.rooms.has(testTopic)).toBe(true);
          
          clientSocket.emit(UNSUBSCRIBE, testTopic);
          done();
        }, 100);
      }, 100);
    });
  });
});
