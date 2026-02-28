export interface Sound {
  id: string;
  title: string;
  author: string;
  tags: string[];
  coordinates: {
    lat: number;
    lng: number;
  };
  audioUrl: string;
  audioData?: ArrayBuffer;
  duration: number;
  likes: number;
  createdAt: Date;
}

export interface SoundMarker {
  sound: Sound;
  isPlaying: boolean;
  volume: number;
}

export interface AudioUploadData {
  title: string;
  author: string;
  tags: string[];
  file: File;
}
