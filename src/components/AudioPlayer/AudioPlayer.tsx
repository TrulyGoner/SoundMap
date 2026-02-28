import { useEffect, useRef, useState } from 'react';
import { FaPlay, FaPause, FaVolumeUp, FaVolumeMute, FaHeart, FaRegHeart, FaTimes } from 'react-icons/fa';
import type { Sound } from '../../types/sound';
import { useAudioStore } from '../../hooks/useAudioStore';
import {
  calculateDistance,
  calculateVolumeByDistance,
  type MapCoordinates,
} from '../../utils/spatialAudio';
import './AudioPlayer.css';

interface AudioPlayerProps {
  sound: Sound;
  userCoordinates?: MapCoordinates;
  onClose?: () => void;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({
  sound,
  userCoordinates,
  onClose,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [distance, setDistance] = useState<number | null>(null);
  const [spatialVolume, setSpatialVolume] = useState(1);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [duration, setDuration] = useState(sound.duration);

  const updateSoundLikes = useAudioStore((state) => state.updateSoundLikes);

  useEffect(() => {
    console.log('🎵 Смена звука:', sound.title, sound.audioUrl);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(sound.duration);
    setAudioError(null);
    setIsLoading(false);

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [sound.id, sound.audioUrl]);

  useEffect(() => {
    if (userCoordinates) {
      const dist = calculateDistance(userCoordinates, sound.coordinates);
      setDistance(dist);
      const volByDist = calculateVolumeByDistance(dist);
      setSpatialVolume(volByDist);
    }
  }, [userCoordinates, sound.coordinates]);

  useEffect(() => {
    console.log('AudioPlayer загружен для звука:', sound.title, 'URL:', sound.audioUrl);
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume * spatialVolume;
    }
  }, [sound, volume, spatialVolume, isMuted]);

  const togglePlay = () => {
    if (!audioRef.current) {
      console.warn('⚠️ Audio ref не инициализирован');
      return;
    }
    
    console.log('🔄 Toggle play. Currently playing:', isPlaying);
    
    if (audioError) {
      console.log('🔄 Сброс ошибки и повторная попытка');
      setAudioError(null);
      return;
    }
    
    if (isPlaying) {
      console.log('⏸️ Пауза');
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      console.log('▶️ Воспроизведение:', sound.audioUrl);
      audioRef.current
        .play()
        .then(() => {
          console.log('✅ Воспроизведение начато');
          setIsPlaying(true);
        })
        .catch((err) => {
          console.error('❌ Ошибка воспроизведения:', err);
          setAudioError('Не удается воспроизвести звук: ' + err.message);
          setIsPlaying(false);
        });
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const handleLike = () => {
    updateSoundLikes(sound.id);
    setIsLiked(true);
  };

  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="audio-player">
      <div className="player-header">
        <div className="sound-title">
          <h3>{sound.title}</h3>
          <p className="sound-author">by {sound.author}</p>
        </div>
        {onClose && (
          <button className="close-player-btn" onClick={onClose}>
            <FaTimes />
          </button>
        )}
      </div>

      <audio
        ref={audioRef}
        src={sound.audioUrl}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        onError={(e: any) => {
          console.error('❌ Ошибка загрузки аудио:', sound.audioUrl, e);
          const error = audioRef.current?.error;
          if (error) {
            const errorMsg = {
              1: 'Загрузка прервана',
              2: 'Ошибка сети',
              3: 'Ошибка декодирования',
              4: 'Формат не поддерживается',
            }[error.code] || 'Неизвестная ошибка';
            setAudioError(`${errorMsg} (${sound.audioUrl})`);
          }
          setIsPlaying(false);
        }}
        onLoadStart={() => {
          console.log('⏳ Начало загрузки:', sound.audioUrl);
          setIsLoading(true);
          setAudioError(null);
        }}
        onCanPlayThrough={() => {
          console.log('✅ Звук готов к воспроизведению:', sound.audioUrl);
          setIsLoading(false);
        }}
        onCanPlay={() => {
          console.log('▶️ Можно воспроизводить:', sound.audioUrl);
          setIsLoading(false);
        }}
        onLoadedMetadata={() => {
          if (audioRef.current) {
            const actualDuration = audioRef.current.duration;
            if (actualDuration && !isNaN(actualDuration)) {
              console.log('📊 Продолжительность:', actualDuration);
              setDuration(actualDuration);
            }
          }
        }}
      />

      <div className="player-info">
        {audioError && (
          <div className="audio-error">
            ⚠️ {audioError}
          </div>
        )}
        {isLoading && !audioError && (
          <div className="audio-loading">
            ⏳ Загрузка звука...
          </div>
        )}
        {distance !== null && (
          <div className="distance-info">
            📍 Расстояние: {distance.toFixed(2)} км
          </div>
        )}
        <div className="tags">
          {sound.tags.map((tag, idx) => (
            <span key={idx} className="tag">
              #{tag}
            </span>
          ))}
        </div>
      </div>

      <div className="player-controls">
        <button className="play-btn" onClick={togglePlay}>
          {isPlaying ? <FaPause /> : <FaPlay />}
        </button>

        <div className="progress-container">
          <span className="time">{formatTime(currentTime)}</span>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
            <input
              type="range"
              min="0"
              max={duration}
              value={currentTime}
              onChange={(e) => {
                const newTime = parseFloat(e.target.value);
                if (audioRef.current) {
                  audioRef.current.currentTime = newTime;
                  setCurrentTime(newTime);
                }
              }}
              className="progress-input"
            />
          </div>
          <span className="time">{formatTime(duration)}</span>
        </div>

        <div className="volume-controls">
          <button
            className="mute-btn"
            onClick={() => setIsMuted(!isMuted)}
          >
            {isMuted ? <FaVolumeMute /> : <FaVolumeUp />}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="volume-slider"
          />
          <span className="volume-label">{Math.round(volume * 100)}%</span>
        </div>

        <button
          className={`like-btn ${isLiked ? 'liked' : ''}`}
          onClick={handleLike}
        >
          {isLiked ? <FaHeart /> : <FaRegHeart />}
          <span className="likes-count">{sound.likes}</span>
        </button>
      </div>

      {spatialVolume < 1 && spatialVolume > 0 && (
        <div className="spatial-info">
          🎧 Пространственное затухание: {Math.round(spatialVolume * 100)}%
        </div>
      )}
    </div>
  );
};
