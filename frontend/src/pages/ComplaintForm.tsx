import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import { ComplaintService } from '../services/complaintService';
import { useTheme } from '../context/ThemeContext';
import { FiUpload, FiSend, FiImage, FiMic, FiX } from 'react-icons/fi';
import { v4 as uuidv4 } from 'uuid';
import SpeechRecognition, { useSpeechRecognition, useSpeechSynthesis } from 'react-speech-recognition';
import imageCompression from 'browser-image-compression';

const CATEGORIES = [
  'technical',
  'billing',
  'service',
  'product',
  'account',
  'feature_request'
];

interface ComplaintFormData {
  title: string;
  description: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
}

const ComplaintForm: React.FC = () => {
  const { resolvedTheme } = useTheme();
  const navigate = useNavigate();
  const [images, setImages] = useState<string[]>([]);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = React.useRef<MediaRecorder | null>(null);

  const { register, handleSubmit, watch, formState: { errors }, setValue } = useForm<ComplaintFormData>({
    defaultValues: {
      title: '',
      description: '',
      category: '',
      priority: 'medium'
    }
  });

  const { mutateAsync: createComplaint, isPending: isSubmitting } = useMutation({
    mutationFn: ComplaintService.create,
    onSuccess: (data) => {
      navigate(`/complaint/${data.id}`);
    }
  });

  const description = watch('description', '');

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    for (const file of files) {
      const options = {
        maxSizeMB: 1,
        maxWidthOrHeight: 1024,
        useWebWorker: true
      };
      try {
        const compressed = await imageCompression(file, options);
        const reader = new FileReader();
        reader.onloadend = () => {
          setImages(prev => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(compressed);
      } catch (error) {
        console.error('Image compression failed:', error);
      }
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      const chunks: BlobPart[] = [];

      mediaRecorder.ondataavailable = (event) => {
        chunks.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        setAudioBlob(blob);
      };

      mediaRecorder.start();
      setIsRecording(true);
      setIsListening(true);

      let seconds = 0;
      const interval = setInterval(() => {
        seconds++;
        setRecordingTime(seconds);
        if (seconds >= 30) {
          stopRecording();
        }
      }, 1000);

      mediaRecorder.onend = () => {
        clearInterval(interval);
        setIsRecording(false);
        setIsListening(false);
        setRecordingTime(0);
      };
    } catch (error) {
      console.error('Microphone access denied:', error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      const tracks = mediaRecorderRef.current.stream.getTracks();
      tracks.forEach(track => track.stop());
    }
  };

  const handleRemoveImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: ComplaintFormData) => {
    try {
      const formData = {
        title: data.title,
        description: data.description,
        category: data.category,
        priority: data.priority,
        images: images.length > 0 ? images : undefined,
        audio: audioBlob ? await blobToBase64(audioBlob) : undefined
      };
      await createComplaint(formData);
    } catch (error) {
      console.error('Failed to create complaint:', error);
    }
  };

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  return (
    <div className={`min-h-screen ${resolvedTheme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Submit a New Complaint</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Fill in the details below to create a complaint ticket</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
            {/* Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Title *
              </label>
              <input
                id="title"
                type="text"
                {...register('title', { required: 'Title is required' })}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  resolvedTheme === 'dark'
                    ? 'border-gray-600 bg-gray-700 text-white'
                    : 'border-gray-300'
                }`}
                placeholder="Brief summary of the issue"
              />
              {errors.title && (
                <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
              )}
            </div>

            {/* Category */}
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Category *
              </label>
              <select
                id="category"
                {...register('category', { required: 'Category is required' })}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  resolvedTheme === 'dark'
                    ? 'border-gray-600 bg-gray-700 text-white'
                    : 'border-gray-300'
                }`}
              >
                <option value="">Select a category</option>
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat} className="capitalize">
                    {cat.replace('_', ' ')}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
              )}
            </div>

            {/* Priority */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Priority
              </label>
              <div className="flex space-x-4">
                {['low', 'medium', 'high', 'critical'].map((priority) => (
                  <label key={priority} className="flex items-center">
                    <input
                      type="radio"
                      name="priority"
                      value={priority}
                      onChange={() => setValue('priority', priority as any)}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300"
                    />
                    <span className="ml-2 text-sm text-gray-700 dark:text-gray-300 capitalize">{priority}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Description *
              </label>
              <textarea
                id="description"
                rows={6}
                {...register('description', { required: 'Description is required' })}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none ${
                  resolvedTheme === 'dark'
                    ? 'border-gray-600 bg-gray-700 text-white'
                    : 'border-gray-300'
                }`}
                placeholder="Please describe your issue in detail..."
              />
              {description && (
                <div className="mt-2 p-2 bg-gray-50 dark:bg-gray-700 rounded-md">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Character count: {description.length}</p>
                </div>
              )}
              {errors.description && (
                <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
              )}
            </div>

            {/* Attachments */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Attachments
              </label>
              <div className="flex flex-wrap gap-4">
                {/* Image Upload */}
                <div className="flex-1 min-w-[200px]">
                  <label className="flex items-center justify-center px-4 py-2 border border-dashed rounded-md cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <FiImage className="h-6 w-6 mr-2 text-gray-400" />
                    <span className="text-sm text-gray-600 dark:text-gray-300">Upload Images</span>
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </div>

                {/* Audio Recording */}
                <div className="flex-1 min-w-[200px]">
                  <button
                    type="button"
                    onClick={isRecording ? stopRecording : startRecording}
                    className={`flex items-center justify-center px-4 py-2 border rounded-md cursor-pointer ${
                      isRecording
                        ? 'bg-red-100 text-red-600 animate-pulse'
                        : 'hover:bg-gray-50 dark:hover:bg-gray-700'
                    }`}
                  >
                    <FiMic className="h-6 w-6 mr-2" />
                    <span className="text-sm">
                      {isRecording ? `Recording... ${recordingTime}s` : 'Record Audio'}
                    </span>
                  </button>
                  {audioBlob && (
                    <div className="mt-2 flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded-md">
                      <span className="text-sm text-gray-600 dark:text-gray-300">Audio recorded</span>
                      <button
                        type="button"
                        onClick={() => setAudioBlob(null)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <FiX className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Image Previews */}
              {images.length > 0 && (
                <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {images.map((image, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={image}
                        alt={`Attachment ${index + 1}`}
                        className="w-full h-24 object-cover rounded-md border-2 border-gray-200 dark:border-gray-600"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(index)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <FiX className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submit Buttons */}
            <div className="flex items-center justify-between pt-6 border-t border-gray-200 dark:border-gray-700">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className={`inline-flex items-center px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors disabled:opacity-50`}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Complaint'}
                <FiSend className="ml-2 h-5 w-5" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ComplaintForm;