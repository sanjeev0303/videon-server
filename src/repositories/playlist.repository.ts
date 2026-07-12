import { prisma } from '../utils/prisma';
import type { IPlaylistRepository } from '../interfaces';
import type { Playlist } from '../../generated/prisma/client';

export class PlaylistRepository implements IPlaylistRepository {
    async create(data: Omit<Playlist, 'created_at' | 'totalVideos'>): Promise<Playlist> {
        return await prisma.playlist.create({
            data: {
                id: data.id,
                user_id: data.user_id,
                name: data.name,
                description: data.description,
                limit: data.limit,
            }
        });
    }

    async findById(id: string): Promise<Playlist | null> {
        return await prisma.playlist.findUnique({
            where: { id },
        });
    }

    async findByUserId(userId: string): Promise<Playlist[]> {
        return await prisma.playlist.findMany({
            where: { user_id: userId },
            orderBy: { created_at: 'desc' }
        });
    }

    async countByUserId(userId: string): Promise<number> {
        return await prisma.playlist.count({
            where: { user_id: userId },
        });
    }

    async update(id: string, data: Partial<Playlist>): Promise<Playlist> {
        return await prisma.playlist.update({
            where: { id },
            data,
        });
    }

    async delete(userId: string, playlistId: string): Promise<void> {
        await prisma.playlist.delete({
            where: { 
                id: playlistId,
                user_id: userId
            },
        });
    }
}
