import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { media } from '@oneminutecloud/media-convert';
import { appConfig } from '../config';
import { AppError } from '../middleware/error.middleware';
import { timestampsToChaptersVtt } from '../utils/vtt.transformer';
import type { IPlayerService, IPlayerRepository } from '../interfaces';

export class PlayerService implements IPlayerService {
  constructor(private readonly playerRepository: IPlayerRepository) {}

  async streamVideo(videoTrackingId: string) {
    if (!videoTrackingId) {
      throw new AppError('VideoTrackingId is required!', 400);
    }

    const videoMetaData = await this.playerRepository.getVideoMetadataByTrackingId(videoTrackingId);

    if (!videoMetaData) {
      throw new AppError(`Video not found with trackingId: ${videoTrackingId}`, 404);
    }

    const sessionId = crypto.randomUUID();

    const analyticsToken = jwt.sign(
      {
        purpose: 'playback_analytics',
        sessionId,
        videoId: videoMetaData.id,
        videoTrackingId: videoMetaData.videoTrackingId,
      },
      appConfig.analyticsJwtSecret,
      { expiresIn: '1h' }
    );

    const timestamps = videoMetaData.timestamps || [];
    const vtt = timestampsToChaptersVtt(timestamps, videoMetaData.videoDuration);

    const data = await media.stream({
      apiKey: appConfig.oneMinuteCloudApiKey,
      trackingId: videoTrackingId,
    });

    return {
      ...data,
      vtt,
      sessionId,
      analyticsToken,
    };
  }
}
