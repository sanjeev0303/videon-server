import type { VideoMetadata } from '../../generated/prisma/client';

export interface IPlayerRepository {
  getVideoMetadataByTrackingId(
    trackingId: string
  ): Promise<Pick<VideoMetadata, 'id' | 'videoTrackingId' | 'timestamps' | 'videoDuration'> | null>;
}
