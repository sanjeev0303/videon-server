import { prisma, redisClient } from '../utils';
import { PLAN_REDIS_TTL_SEC, usageRedisKey } from '../config';
import type { Prisma, VideoMetadata, PendingUploads, TranscodingMetadata, Usage, Playlist } from '../../generated/prisma/client';
import type { IUploadRepository } from '../interfaces';

export class UploadRepository implements IUploadRepository {
  async createVideoMetadata(data: Prisma.VideoMetadataUncheckedCreateInput): Promise<VideoMetadata> {
    return prisma.videoMetadata.create({
      data,
    });
  }

  async createPendingUpload(data: Prisma.PendingUploadsUncheckedCreateInput): Promise<PendingUploads> {
    return prisma.pendingUploads.create({
      data,
    });
  }

  async incrementRedisStorageUsage(userId: string, reservedBytes: number): Promise<void> {
    const rKey = usageRedisKey(userId);
    const exists = await redisClient.exists(rKey);
    if (exists) {
      await redisClient.hincrby(rKey, 'storageUsage', reservedBytes);
      void redisClient.expire(rKey, PLAN_REDIS_TTL_SEC);
    }
  }

  async deletePendingUploadsByVideoId(videoId: string): Promise<void> {
    await prisma.pendingUploads.deleteMany({
      where: { video_id: videoId },
    });
  }

  async updateVideoMetadata(id: string, data: Prisma.VideoMetadataUpdateInput): Promise<VideoMetadata> {
    return prisma.videoMetadata.update({
      where: { id },
      data,
    });
  }

  async updateVideoMetadataByTrackingId(trackingId: string, data: Prisma.VideoMetadataUpdateManyMutationInput): Promise<void> {
    await prisma.videoMetadata.updateMany({
      where: { videoTrackingId: trackingId },
      data,
    });
  }

  async getVideoMetadataByTrackingId(trackingId: string): Promise<{ id: string; user_id: string; videoSize: bigint } | null> {
    return prisma.videoMetadata.findFirst({
      where: { videoTrackingId: trackingId },
      select: {
        id: true,
        user_id: true,
        videoSize: true,
      },
    });
  }

  async createTranscodingMetadata(data: Prisma.TranscodingMetadataUncheckedCreateInput): Promise<TranscodingMetadata> {
    return prisma.transcodingMetadata.create({
      data,
    });
  }

  async getTranscodingMetadataByVideoId(videoId: string): Promise<Pick<TranscodingMetadata, 'id' | 'totalSizeBytes'> | null> {
    return prisma.transcodingMetadata.findFirst({
      where: { video_id: videoId },
      select: {
        id: true,
        totalSizeBytes: true,
      },
    });
  }

  async updateTranscodingMetadata(id: string, data: Prisma.TranscodingMetadataUpdateInput): Promise<TranscodingMetadata> {
    return prisma.transcodingMetadata.update({
      where: { id },
      data,
    });
  }

  async getUsageByUserId(userId: string): Promise<Pick<Usage, 'id' | 'storage_usage'> | null> {
    return prisma.usage.findFirst({
      where: { user_id: userId },
      select: {
        id: true,
        storage_usage: true,
      },
    });
  }

  async createUsage(data: Prisma.UsageUncheckedCreateInput): Promise<Usage> {
    return prisma.usage.create({
      data,
    });
  }

  async updateUsageStorageById(id: string, totalStorageUsage: bigint): Promise<Usage> {
    return prisma.usage.update({
      where: { id },
      data: {
        storage_usage: totalStorageUsage,
        updated_at: new Date(),
      },
    });
  }

  async setRedisStorageUsage(userId: string, totalStorageUsage: string): Promise<void> {
    const rKey = usageRedisKey(userId);
    const exists = await redisClient.exists(rKey);
    if (exists) {
      await redisClient.hset(rKey, 'storageUsage', totalStorageUsage);
      void redisClient.expire(rKey, PLAN_REDIS_TTL_SEC);
    }
  }

  async getVideosMetadata(userId: string): Promise<{
    id: string;
    title: string;
    description: string | null;
    thumbnailTrackingId: string | null;
    videoTrackingId: string | null;
    status: string;
    playlist_id: string | null;
    playlist_name?: string;
  }[]> {
    const videos = await prisma.videoMetadata.findMany({
      where: { user_id: userId },
      select: {
        id: true,
        title: true,
        description: true,
        thumbnailTrackingId: true,
        videoTrackingId: true,
        status: true,
        playlist_id: true,
      },
      orderBy: { created_at: 'asc' },
    });

    const playlistIds = videos.map(v => v.playlist_id).filter(id => id != null) as string[];
    let playlists: Pick<Playlist, 'id' | 'name'>[] = [];

    if (playlistIds.length > 0) {
      playlists = await prisma.playlist.findMany({
        where: { id: { in: playlistIds } },
        select: { id: true, name: true },
      });
    }

    const playlistMap = new Map(playlists.map(p => [p.id, p.name]));

    return videos.map(video => ({
      id: video.id,
      title: video.title,
      description: video.description,
      thumbnailTrackingId: video.thumbnailTrackingId,
      videoTrackingId: video.videoTrackingId,
      status: video.status,
      playlist_id: video.playlist_id,
      playlist_name: video.playlist_id ? playlistMap.get(video.playlist_id) : undefined,
    }));
  }
}
