import { useState, useEffect, useRef, useCallback } from 'react';
import type { FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/features/auth/context/useAuth';
import { useUserConsent } from '@/features/consent/hooks/useUserConsent';
import { isTooManyRequests } from '@/shared/api/edgeClient';
import { useScreenshot } from '@/shared/hooks/useScreenshot';
import { feedbackApi } from '../api/feedbackApi';
import { useFeedbackHint } from './useFeedbackHint';
import type { FeedbackFormState, FeedbackType } from '../types';

const EMPTY_FORM: FeedbackFormState = { type: 'data_error', message: '' };
const SUCCESS_VISIBLE_MS = 3000;
const CLOSE_ANIMATION_MS = 400;

export const useFeedbackWidget = () => {
  const { t } = useTranslation('db');
  const { session } = useAuth();
  const { showRodoModal } = useUserConsent();
  const { isCapturing, screenshotFile, screenshotPreview, captureScreen, removeScreenshot } = useScreenshot();
  const { showHint, setShowHint } = useFeedbackHint(showRodoModal);

  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isClosing, setIsClosing] = useState<boolean>(false);
  const [sent, setSent] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [formData, setFormData] = useState<FeedbackFormState>(EMPTY_FORM);

  const widgetRef = useRef<HTMLDivElement>(null);

  const submitMutation = useMutation({
    mutationFn: async () => {
      let screenshotPath: string | null = null;
      if (screenshotFile) {
        if (!session?.user.id) throw new Error('Sign in to attach a screenshot');
        screenshotPath = await feedbackApi.uploadScreenshot(session.user.id, screenshotFile);
      }

      return feedbackApi.submit({
        email: session?.user?.email,
        message: formData.message,
        type: formData.type,
        user_id: session?.user?.id,
        page_url: globalThis.location.origin + globalThis.location.pathname,
        screenshot_url: screenshotPath,
        screen_size: `${globalThis.innerWidth}x${globalThis.innerHeight}`,
        browser_info: navigator.userAgent
      });
    },
    onSuccess: () => {
      setSent(true);
      setErrorMsg('');
    },
    onError: error => {
      setErrorMsg(t(isTooManyRequests(error) ? 'common.too_many_requests' : 'feedback.errors.submit_failed'));
    }
  });

  const resetSentForm = useCallback(() => {
    setSent(false);
    setFormData(EMPTY_FORM);
    removeScreenshot();
  }, [removeScreenshot]);

  // Leave the thank-you message on screen for a moment. If the widget was closed
  // while sending, wait: the user has not seen the result yet.
  useEffect(() => {
    if (!sent || !isOpen) return;
    const timer = setTimeout(() => setIsClosing(true), SUCCESS_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [sent, isOpen]);

  useEffect(() => {
    if (!isClosing) return;
    const timer = setTimeout(() => {
      setIsOpen(false);
      setIsClosing(false);
      setShowHint(false);
      setErrorMsg('');
      if (sent) resetSentForm();
    }, CLOSE_ANIMATION_MS);
    return () => clearTimeout(timer);
  }, [isClosing, sent, resetSentForm, setShowHint]);

  const toggleModal = () => {
    if (isOpen) {
      setIsClosing(true);
    } else {
      setIsOpen(true);
      setShowHint(false);
    }
  };

  const handleCapture = async () => {
    try {
      setErrorMsg('');
      await captureScreen(widgetRef);
    } catch {
      setErrorMsg(t('feedback.errors.screenshot_failed'));
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formData.message.trim() && !screenshotFile) {
      setErrorMsg(t('feedback.errors.description_required'));
      return;
    }
    setErrorMsg('');
    submitMutation.mutate();
  };

  const updateType = (type: FeedbackType) => {
    setFormData(prev => ({ ...prev, type }));
    setErrorMsg('');
  };

  const updateMessage = (message: string) => {
    setFormData(prev => ({ ...prev, message }));
    setErrorMsg('');
  };

  return {
    isAvailable: Boolean(session) && !showRodoModal,
    isOpen,
    isClosing,
    showHint,
    sent,
    errorMsg,
    widgetRef,
    formData,
    isCapturing,
    screenshotPreview,
    isPending: submitMutation.isPending,
    setShowHint,
    toggleModal,
    handleCapture,
    handleSubmit,
    removeScreenshot,
    updateType,
    updateMessage
  };
};
