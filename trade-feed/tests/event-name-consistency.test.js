const fs = require('fs');
const path = require('path');
const { SUBSCRIBE, UNSUBSCRIBE, PUBLISH } = require('../constants');

describe('Event Name Consistency Tests', () => {
  describe('Server constants file validation', () => {
    it('should export all required event constants', () => {
      const constants = require('../constants');
      
      expect(constants).toHaveProperty('SUBSCRIBE');
      expect(constants).toHaveProperty('UNSUBSCRIBE');
      expect(constants).toHaveProperty('PUBLISH');
    });

    it('should have constants that are non-empty strings', () => {
      expect(SUBSCRIBE.length).toBeGreaterThan(0);
      expect(UNSUBSCRIBE.length).toBeGreaterThan(0);
      expect(PUBLISH.length).toBeGreaterThan(0);
    });
  });

  describe('Client-Server event name matching', () => {
    const angularClientPath = path.join(__dirname, '../../web-front-end/angular/main/app/service/trade-feed.service.ts');
    const reactClientPath = path.join(__dirname, '../../web-front-end/react/src/Datatable/Datatable.tsx');
    const htmlTestPagePath = path.join(__dirname, '../index.html');

    describe('Angular client compatibility', () => {
      let angularContent;

      beforeAll(() => {
        if (fs.existsSync(angularClientPath)) {
          angularContent = fs.readFileSync(angularClientPath, 'utf8');
        }
      });

      it('should have Angular client file available', () => {
        expect(fs.existsSync(angularClientPath)).toBe(true);
      });

      it('should use matching SUBSCRIBE event name in Angular client', () => {
        expect(angularContent).toContain(`'${SUBSCRIBE}'`);
      });

      it('should use matching UNSUBSCRIBE event name in Angular client', () => {
        expect(angularContent).toContain(`'${UNSUBSCRIBE}'`);
      });

      it('should use matching PUBLISH event name in Angular client', () => {
        expect(angularContent).toContain(`'${PUBLISH}'`);
      });

      it('should NOT contain the typo "unusbscribe" in Angular client', () => {
        expect(angularContent).not.toContain('unusbscribe');
      });
    });

    describe('React client compatibility', () => {
      let reactContent;

      beforeAll(() => {
        if (fs.existsSync(reactClientPath)) {
          reactContent = fs.readFileSync(reactClientPath, 'utf8');
        }
      });

      it('should have React client file available', () => {
        expect(fs.existsSync(reactClientPath)).toBe(true);
      });

      it('should use matching SUBSCRIBE event name in React client', () => {
        expect(reactContent).toContain(`'${SUBSCRIBE}'`);
      });

      it('should use matching UNSUBSCRIBE event name in React client', () => {
        expect(reactContent).toContain(`'${UNSUBSCRIBE}'`);
      });

      it('should use matching PUBLISH event name in React client', () => {
        expect(reactContent).toContain(`'${PUBLISH}'`);
      });

      it('should NOT contain the typo "unusbscribe" in React client', () => {
        expect(reactContent).not.toContain('unusbscribe');
      });
    });

    describe('HTML test page compatibility', () => {
      let htmlContent;

      beforeAll(() => {
        if (fs.existsSync(htmlTestPagePath)) {
          htmlContent = fs.readFileSync(htmlTestPagePath, 'utf8');
        }
      });

      it('should have HTML test page file available', () => {
        expect(fs.existsSync(htmlTestPagePath)).toBe(true);
      });

      it('should use matching SUBSCRIBE event name in HTML test page', () => {
        expect(htmlContent).toContain(`'${SUBSCRIBE}'`);
      });

      it('should use matching UNSUBSCRIBE event name in HTML test page', () => {
        expect(htmlContent).toContain(`'${UNSUBSCRIBE}'`);
      });

      it('should use matching PUBLISH event name in HTML test page', () => {
        expect(htmlContent).toContain(`'${PUBLISH}'`);
      });

      it('should NOT contain the typo "unusbscribe" in HTML test page', () => {
        expect(htmlContent).not.toContain('unusbscribe');
      });
    });
  });

  describe('Server index.js validation', () => {
    const serverIndexPath = path.join(__dirname, '../index.js');
    let serverContent;

    beforeAll(() => {
      if (fs.existsSync(serverIndexPath)) {
        serverContent = fs.readFileSync(serverIndexPath, 'utf8');
      }
    });

    it('should have server index.js file available', () => {
      expect(fs.existsSync(serverIndexPath)).toBe(true);
    });

    it('should import constants from constants.js', () => {
      expect(serverContent).toContain("require('./constants')");
    });

    it('should NOT contain the typo "unusbscribe" in server code', () => {
      expect(serverContent).not.toContain('unusbscribe');
    });

    it('should register socket.on handler for SUBSCRIBE', () => {
      expect(serverContent).toContain('socket.on(SUBSCRIBE');
    });

    it('should register socket.on handler for UNSUBSCRIBE', () => {
      expect(serverContent).toContain('socket.on(UNSUBSCRIBE');
    });

    it('should register socket.on handler for PUBLISH', () => {
      expect(serverContent).toContain('socket.on(PUBLISH');
    });
  });

  describe('No hardcoded event names in server', () => {
    const serverIndexPath = path.join(__dirname, '../index.js');
    let serverContent;

    beforeAll(() => {
      if (fs.existsSync(serverIndexPath)) {
        serverContent = fs.readFileSync(serverIndexPath, 'utf8');
      }
    });

    it('should not have hardcoded "subscribe" string in socket.on calls', () => {
      const hardcodedPattern = /socket\.on\s*\(\s*['"]subscribe['"]/;
      expect(hardcodedPattern.test(serverContent)).toBe(false);
    });

    it('should not have hardcoded "unsubscribe" string in socket.on calls', () => {
      const hardcodedPattern = /socket\.on\s*\(\s*['"]unsubscribe['"]/;
      expect(hardcodedPattern.test(serverContent)).toBe(false);
    });

    it('should not have hardcoded "publish" string in socket.on calls', () => {
      const hardcodedPattern = /socket\.on\s*\(\s*['"]publish['"]/;
      expect(hardcodedPattern.test(serverContent)).toBe(false);
    });
  });
});
