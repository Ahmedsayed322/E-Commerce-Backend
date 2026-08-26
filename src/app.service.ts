import { Injectable } from '@nestjs/common';
import { pipeline } from 'stream';
import { promisify } from 'util';
import { NextFunction, Request, Response } from 'express';
import { S3Service } from './common/service/s3/s3.service';

@Injectable()
export class AppService {
  private s3WritableStream;
  constructor(private s3: S3Service) {
    this.s3WritableStream = promisify(pipeline);
  }

  async previewUpload(req: Request, res: Response, next: NextFunction) {
    try {
      const params = req.params as any;
      let key = '';
      if (Array.isArray(params.path)) {
        key = params.path.join('/');
      } else if (typeof params.path === 'string') {
        key = params.path;
      } else if (params[0]) {
        key = params[0];
      } else {
        key = req.url.replace(/^\/uploads\/?/, '').split('?')[0];
      }

      const fileObj = await this.s3.getFile(key);
      res.setHeader(
        'Content-Type',
        fileObj.ContentType || 'application/octet-stream',
      );
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      res.setHeader('Access-Control-Allow-Origin', '*');

      if (req.query.download) {
        res.setHeader(
          'Content-Disposition',
          `attachment; filename="${key.split('/').at(-1)}"`,
        );
      }
      await this.s3WritableStream(fileObj.Body as any, res);
    } catch (err: any) {
      if (err.code === 'ERR_STREAM_PREMATURE_CLOSE') return;
      if (!res.headersSent) {
        next(err);
      }
    }
  }
}
