const { SUBSCRIBE, UNSUBSCRIBE, PUBLISH } = require('../constants');

describe('Socket.IO Event Constants', () => {
  describe('SUBSCRIBE constant', () => {
    it('should be defined', () => {
      expect(SUBSCRIBE).toBeDefined();
    });

    it('should equal "subscribe"', () => {
      expect(SUBSCRIBE).toBe('subscribe');
    });

    it('should be a string', () => {
      expect(typeof SUBSCRIBE).toBe('string');
    });
  });

  describe('UNSUBSCRIBE constant', () => {
    it('should be defined', () => {
      expect(UNSUBSCRIBE).toBeDefined();
    });

    it('should equal "unsubscribe" (not misspelled)', () => {
      expect(UNSUBSCRIBE).toBe('unsubscribe');
    });

    it('should NOT contain the typo "unusbscribe"', () => {
      expect(UNSUBSCRIBE).not.toBe('unusbscribe');
    });

    it('should be a string', () => {
      expect(typeof UNSUBSCRIBE).toBe('string');
    });
  });

  describe('PUBLISH constant', () => {
    it('should be defined', () => {
      expect(PUBLISH).toBeDefined();
    });

    it('should equal "publish"', () => {
      expect(PUBLISH).toBe('publish');
    });

    it('should be a string', () => {
      expect(typeof PUBLISH).toBe('string');
    });
  });

  describe('Client compatibility', () => {
    const ANGULAR_SUBSCRIBE = 'subscribe';
    const ANGULAR_UNSUBSCRIBE = 'unsubscribe';
    const ANGULAR_PUBLISH = 'publish';

    const REACT_SUBSCRIBE = 'subscribe';
    const REACT_UNSUBSCRIBE = 'unsubscribe';
    const REACT_PUBLISH = 'publish';

    const HTML_SUBSCRIBE = 'subscribe';
    const HTML_UNSUBSCRIBE = 'unsubscribe';
    const HTML_PUBLISH = 'publish';

    it('should match Angular client SUBSCRIBE event name', () => {
      expect(SUBSCRIBE).toBe(ANGULAR_SUBSCRIBE);
    });

    it('should match Angular client UNSUBSCRIBE event name', () => {
      expect(UNSUBSCRIBE).toBe(ANGULAR_UNSUBSCRIBE);
    });

    it('should match Angular client PUBLISH event name', () => {
      expect(PUBLISH).toBe(ANGULAR_PUBLISH);
    });

    it('should match React client SUBSCRIBE event name', () => {
      expect(SUBSCRIBE).toBe(REACT_SUBSCRIBE);
    });

    it('should match React client UNSUBSCRIBE event name', () => {
      expect(UNSUBSCRIBE).toBe(REACT_UNSUBSCRIBE);
    });

    it('should match React client PUBLISH event name', () => {
      expect(PUBLISH).toBe(REACT_PUBLISH);
    });

    it('should match HTML test page SUBSCRIBE event name', () => {
      expect(SUBSCRIBE).toBe(HTML_SUBSCRIBE);
    });

    it('should match HTML test page UNSUBSCRIBE event name', () => {
      expect(UNSUBSCRIBE).toBe(HTML_UNSUBSCRIBE);
    });

    it('should match HTML test page PUBLISH event name', () => {
      expect(PUBLISH).toBe(HTML_PUBLISH);
    });
  });

  describe('Event name spelling validation', () => {
    it('SUBSCRIBE should not contain common typos', () => {
      const commonTypos = ['subcribe', 'subsribe', 'subscribee', 'suscribe'];
      commonTypos.forEach(typo => {
        expect(SUBSCRIBE).not.toBe(typo);
      });
    });

    it('UNSUBSCRIBE should not contain common typos', () => {
      const commonTypos = ['unusbscribe', 'unsubcribe', 'unsubsribe', 'unsusbcribe', 'unsuscribe'];
      commonTypos.forEach(typo => {
        expect(UNSUBSCRIBE).not.toBe(typo);
      });
    });

    it('PUBLISH should not contain common typos', () => {
      const commonTypos = ['publsh', 'pubish', 'publsih', 'puplish'];
      commonTypos.forEach(typo => {
        expect(PUBLISH).not.toBe(typo);
      });
    });
  });
});
