export interface IPlayerService {
  streamVideo(videoTrackingId: string): Promise<any>;
}
