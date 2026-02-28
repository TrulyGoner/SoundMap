import { useState, useRef } from 'react';
import { FaTimes, FaUpload } from 'react-icons/fa';
import type { Sound } from '../../types/sound';
import { useAudioStore } from '../../hooks/useAudioStore';
import './AudioUploadModal.css';

interface AudioUploadModalProps {
  isOpen: boolean;
  coordinates?: { lat: number; lng: number };
  onClose: () => void;
}

export const AudioUploadModal: React.FC<AudioUploadModalProps> = ({
  isOpen,
  coordinates,
  onClose,
}) => {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [tags, setTags] = useState('');
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioFileName, setAudioFileName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const addSound = useAudioStore((state) => state.addSound);

  const resetForm = () => {
    setTitle('');
    setAuthor('');
    setTags('');
    setAudioFile(null);
    setAudioFileName('');
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('audio/')) {
      setAudioFile(file);
      setAudioFileName(file.name);
    } else {
      alert('Пожалуйста выберите аудиофайл');
      setAudioFile(null);
      setAudioFileName('');
    }
  };

  const getAudioDuration = (file: File): Promise<number> => {
    return new Promise((resolve, reject) => {
      const audio = new Audio();
      audio.onloadedmetadata = () => resolve(audio.duration);
      audio.onerror = reject;
      audio.src = URL.createObjectURL(file);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title || !author || !audioFile || !coordinates) {
      alert('Пожалуйста заполните все поля');
      return;
    }

    setIsLoading(true);

    try {
      // Получить длительность аудио
      const duration = await getAudioDuration(audioFile);

      // Создать URL для аудиофайла
      const audioUrl = URL.createObjectURL(audioFile);

      // Создать новый звук
      const newSound: Sound = {
        id: `sound-${Date.now()}`,
        title,
        author,
        tags: tags.split(',').map((tag) => tag.trim()).filter(Boolean),
        coordinates,
        audioUrl,
        duration,
        likes: 0,
        createdAt: new Date(),
      };

      // Добавить звук в хранилище
      addSound(newSound);

      // Закрыть модальное окно и очистить форму
      resetForm();
      onClose();

      alert('Звук успешно добавлен!');
    } catch (error) {
      console.error('Ошибка при загрузке звука:', error);
      alert('Ошибка при загрузке звука');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Загрузить новый звук</h2>
          <button className="close-btn" onClick={onClose}>
            <FaTimes />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="upload-form">
          <div className="form-group">
            <label htmlFor="title">Название звука *</label>
            <input
              id="title"
              type="text"
              placeholder="Например: Пение птиц в парке"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="author">Автор *</label>
            <input
              id="author"
              type="text"
              placeholder="Ваше имя"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="tags">Теги (через запятую)</label>
            <input
              id="tags"
              type="text"
              placeholder="Например: природа, птицы, лес"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="audio">Аудиофайл *</label>
            <div className="file-input-wrapper">
              <input
                ref={fileInputRef}
                id="audio"
                type="file"
                accept="audio/*"
                onChange={handleFileSelect}
                disabled={isLoading}
                style={{ display: 'none' }}
              />
              <button
                type="button"
                className="file-select-btn"
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
              >
                <FaUpload /> Выбрать файл
              </button>
              {audioFileName && (
                <span className="file-name">{audioFileName}</span>
              )}
            </div>
          </div>

          {coordinates && (
            <div className="coordinates-info">
              <p>
                📍 Координаты: {coordinates.lat.toFixed(4)}, {coordinates.lng.toFixed(4)}
              </p>
            </div>
          )}

          <div className="form-actions">
            <button
              type="button"
              className="btn-cancel"
              onClick={onClose}
              disabled={isLoading}
            >
              Отмена
            </button>
            <button
              type="submit"
              className="btn-submit"
              disabled={isLoading}
            >
              {isLoading ? 'Загрузка...' : 'Загрузить звук'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
