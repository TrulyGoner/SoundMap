import { useState } from 'react';
import Map from './components/Map/Map';
import { AudioUploadModal } from './components/AudioUpload/AudioUploadModal';
import { AudioPlayer } from './components/AudioPlayer/AudioPlayer';
import { useAudioStore } from './hooks/useAudioStore';
import './App.css';

function App() {
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadCoordinates, setUploadCoordinates] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [selectedSound, setSelectedSound] = useState<string | null>(null);
  const [userCoordinates] = useState({
    lat: 55.75,
    lng: 37.6,
  });

  const sounds = useAudioStore((state) => state.sounds);
  const currentSound = sounds.find((s) => s.id === selectedSound);

  const handleMapClick = (coords: { lat: number; lng: number }) => {
    setUploadCoordinates(coords);
    setIsUploadModalOpen(true);
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-content">
          <h1 className="app-title">🎵 SoundMap</h1>
          <p className="app-subtitle">Интерактивная карта звуков и аудио ландшафтов</p>
        </div>
        <div className="header-stats">
          <div className="stat">
            <span className="stat-value">{sounds.length}</span>
            <span className="stat-label">звуков</span>
          </div>
        </div>
      </header>

      <div className="app-layout">
        <div className="map-section">
          <Map 
            onAddSound={handleMapClick}
            onMarkerClick={(soundId) => setSelectedSound(soundId)}
          />
        </div>

        <aside className="sidebar">
          <div className="sidebar-header">
            <h2>Звуки на карте</h2>
            {sounds.length === 0 && (
              <p className="empty-message">
                Нажмите на карту чтобы добавить новый звук
              </p>
            )}
          </div>

          <div className="sounds-list">
            {sounds.map((sound) => (
              <div
                key={sound.id}
                className={`sound-item ${selectedSound === sound.id ? 'selected' : ''}`}
                onClick={() => setSelectedSound(sound.id)}
              >
                <div className="sound-item-info">
                  <h4>{sound.title}</h4>
                  <p className="sound-item-author">{sound.author}</p>
                  <div className="sound-item-meta">
                    <span className="meta-item">
                      ❤️ {sound.likes}
                    </span>
                    <span className="meta-item">
                      ⏱️ {Math.floor(sound.duration)}s
                    </span>
                  </div>
                </div>
                <button
                  className="sound-item-remove"
                  onClick={(e) => {
                    e.stopPropagation();
                    // Функция удаления если нужна
                  }}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </aside>

        <div className="player-section">
          {currentSound ? (
            <AudioPlayer
              sound={currentSound}
              userCoordinates={userCoordinates}
              onClose={() => setSelectedSound(null)}
            />
          ) : (
            <div className="no-player">
              <p>Выберите звук из списка для прослушивания</p>
            </div>
          )}
        </div>
      </div>

      <AudioUploadModal
        isOpen={isUploadModalOpen}
        coordinates={uploadCoordinates || undefined}
        onClose={() => {
          setIsUploadModalOpen(false);
          setUploadCoordinates(null);
        }}
      />
    </div>
  );
}

export default App;
