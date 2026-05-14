import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { UhiModule } from './uhi/uhi.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    UhiModule,
  ],
})
export class AppModule {}
