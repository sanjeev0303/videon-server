import { Request, Response, NextFunction } from 'express';
import { PlayerService } from '../services/player.service';

export class PlayerController {
  constructor(private readonly playerService: PlayerService) {}

  public loadVideo = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { videoTrackingId } = req.params;
      const data = await this.playerService.streamVideo(videoTrackingId as string);
      res.status(200).json(data);
    } catch (error) {
      next(error);
    }
  };
}
