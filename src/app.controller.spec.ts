import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('health', () => {
    it('should return service health payload', () => {
      const response = appController.health();
      expect(response.status).toBe('ok');
      expect(response.service).toBe('meta-insights-service');
      expect(response.timestamp).toBeDefined();
    });
  });
});
