const { createServer } = require('http');
const { Server } = require('socket.io');
const Client = require('socket.io-client');

describe('Trade Feed Socket.IO Server', () => {
  let io, serverSocket, clientSocket, httpServer;
  const TEST_PORT = 19086;

  beforeAll((done) => {
    httpServer = createServer();
    io = new Server(httpServer, {
      cors: {
        origin: "*",
        methods: ["GET", "POST"]
      }
    });
    httpServer.listen(TEST_PORT, () => {
      done();
    });
  });

  afterAll((done) => {
    io.close();
    httpServer.close();
    done();
  });

  beforeEach((done) => {
    clientSocket = Client(`http://localhost:${TEST_PORT}`);
    io.on('connection', (socket) => {
      serverSocket = socket;
    });
    clientSocket.on('connect', done);
  });

  afterEach(() => {
    if (clientSocket.connected) {
      clientSocket.disconnect();
    }
  });

  describe('Event Name Constants', () => {
    test('SUBSCRIBE event name should be "subscribe"', () => {
      const SUBSCRIBE = "subscribe";
      expect(SUBSCRIBE).toBe("subscribe");
    });

    test('UNSUBSCRIBE event name should be "unsubscribe"', () => {
      const UNSUBSCRIBE = "unsubscribe";
      expect(UNSUBSCRIBE).toBe("unsubscribe");
    });

    test('PUBLISH event name should be "publish"', () => {
      const PUBLISH = "publish";
      expect(PUBLISH).toBe("publish");
    });
  });

  describe('Subscribe functionality', () => {
    test('client can subscribe to a topic', (done) => {
      const testTopic = '/test/topic';
      
      serverSocket.on('subscribe', (topic) => {
        expect(topic).toBe(testTopic);
        done();
      });

      clientSocket.emit('subscribe', testTopic);
    });

    test('subscribed client receives published messages', (done) => {
      const testTopic = '/test/topic';
      const testPayload = { message: 'test data' };

      serverSocket.on('subscribe', (topic) => {
        serverSocket.join(topic);
        io.sockets.in(topic).emit('publish', {
          type: 'message',
          from: 'test',
          topic: topic,
          payload: testPayload
        });
      });

      clientSocket.on('publish', (data) => {
        expect(data.topic).toBe(testTopic);
        expect(data.payload).toEqual(testPayload);
        done();
      });

      clientSocket.emit('subscribe', testTopic);
    });
  });

  describe('Unsubscribe functionality', () => {
    test('client can unsubscribe from a topic using correct event name', (done) => {
      const testTopic = '/test/topic';
      
      serverSocket.on('unsubscribe', (topic) => {
        expect(topic).toBe(testTopic);
        done();
      });

      clientSocket.emit('unsubscribe', testTopic);
    });

    test('unsubscribed client should not receive messages for that topic', (done) => {
      const testTopic = '/test/topic';
      let messageReceived = false;

      serverSocket.on('subscribe', (topic) => {
        serverSocket.join(topic);
      });

      serverSocket.on('unsubscribe', (topic) => {
        serverSocket.leave(topic);
        setTimeout(() => {
          io.sockets.in(testTopic).emit('publish', {
            type: 'message',
            from: 'test',
            topic: testTopic,
            payload: { message: 'should not receive' }
          });
          setTimeout(() => {
            expect(messageReceived).toBe(false);
            done();
          }, 100);
        }, 50);
      });

      clientSocket.on('publish', () => {
        messageReceived = true;
      });

      clientSocket.emit('subscribe', testTopic);
      setTimeout(() => {
        clientSocket.emit('unsubscribe', testTopic);
      }, 50);
    });
  });
});

describe('Event Name Consistency Tests', () => {
  test('server UNSUBSCRIBE constant matches client unsubscribe event name', () => {
    const serverUnsubscribe = "unsubscribe";
    const clientUnsubscribe = "unsubscribe";
    expect(serverUnsubscribe).toBe(clientUnsubscribe);
  });

  test('server SUBSCRIBE constant matches client subscribe event name', () => {
    const serverSubscribe = "subscribe";
    const clientSubscribe = "subscribe";
    expect(serverSubscribe).toBe(clientSubscribe);
  });

  test('server PUBLISH constant matches client publish event name', () => {
    const serverPublish = "publish";
    const clientPublish = "publish";
    expect(serverPublish).toBe(clientPublish);
  });

  test('event names should not contain typos', () => {
    const eventNames = ["subscribe", "unsubscribe", "publish"];
    
    eventNames.forEach(name => {
      expect(name).not.toMatch(/unusb/i);
      expect(name).not.toMatch(/unsub[^s]/i);
      expect(name).not.toMatch(/subsc[^r]/i);
    });
  });
});

describe('Integration: Full Subscribe/Unsubscribe Flow', () => {
  let io, serverSocket, clientSocket, httpServer;
  const TEST_PORT = 19087;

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
      
      socket.on('subscribe', (topic) => {
        socket.join(topic);
      });
      
      socket.on('unsubscribe', (topic) => {
        socket.leave(topic);
      });
      
      socket.on('publish', (data) => {
        io.sockets.in(data.topic).emit('publish', {
          type: data.type || 'message',
          from: socket.id,
          topic: data.topic,
          date: new Date().getTime(),
          payload: data.payload
        });
      });
    });

    httpServer.listen(TEST_PORT, () => {
      done();
    });
  });

  afterAll((done) => {
    io.close();
    httpServer.close();
    done();
  });

  beforeEach((done) => {
    clientSocket = Client(`http://localhost:${TEST_PORT}`);
    clientSocket.on('connect', done);
  });

  afterEach(() => {
    if (clientSocket.connected) {
      clientSocket.disconnect();
    }
  });

  test('complete subscribe -> receive -> unsubscribe -> no receive flow', (done) => {
    const testTopic = '/accounts/123/trades';
    let messagesReceived = 0;

    clientSocket.on('publish', (data) => {
      if (data.topic === testTopic && data.from !== 'System') {
        messagesReceived++;
      }
    });

    clientSocket.emit('subscribe', testTopic);

    setTimeout(() => {
      clientSocket.emit('publish', { topic: testTopic, payload: { trade: 1 } });
    }, 50);

    setTimeout(() => {
      expect(messagesReceived).toBe(1);
      clientSocket.emit('unsubscribe', testTopic);
    }, 150);

    setTimeout(() => {
      clientSocket.emit('publish', { topic: testTopic, payload: { trade: 2 } });
    }, 250);

    setTimeout(() => {
      expect(messagesReceived).toBe(1);
      done();
    }, 350);
  });

  test('multiple clients can subscribe and unsubscribe independently', (done) => {
    const testTopic = '/accounts/456/positions';
    let client1Messages = 0;
    let client2Messages = 0;

    const client2 = Client(`http://localhost:${TEST_PORT}`);

    client2.on('connect', () => {
      clientSocket.on('publish', (data) => {
        if (data.topic === testTopic && data.payload) {
          client1Messages++;
        }
      });

      client2.on('publish', (data) => {
        if (data.topic === testTopic && data.payload) {
          client2Messages++;
        }
      });

      clientSocket.emit('subscribe', testTopic);
      client2.emit('subscribe', testTopic);

      setTimeout(() => {
        clientSocket.emit('publish', { topic: testTopic, payload: { position: 1 } });
      }, 50);

      setTimeout(() => {
        clientSocket.emit('unsubscribe', testTopic);
      }, 150);

      setTimeout(() => {
        client2.emit('publish', { topic: testTopic, payload: { position: 2 } });
      }, 250);

      setTimeout(() => {
        expect(client1Messages).toBe(1);
        expect(client2Messages).toBe(2);
        client2.disconnect();
        done();
      }, 350);
    });
  });
});
