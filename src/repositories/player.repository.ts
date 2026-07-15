import { prisma } from '../utils/prisma';
import type { IPlayerRepository } from '../interfaces';

export class PlayerRepository implements IPlayerRepository {
  async getVideoMetadataByTrackingId(trackingId: string) {
    return prisma.videoMetadata.findFirst({
      where: {
        videoTrackingId: trackingId,
      },
      select: {
        id: true,
        videoTrackingId: true,
        timestamps: true,
        videoDuration: true,
      },
    });
  }
}
