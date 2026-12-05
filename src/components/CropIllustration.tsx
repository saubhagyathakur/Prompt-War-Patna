import React from 'react';
import type { BiharCropId } from '../data/biharCrops';

interface CropIllustrationProps {
  cropId: BiharCropId;
  className?: string;
}

export const CropIllustration: React.FC<CropIllustrationProps> = ({ cropId, className = 'w-10 h-10' }) => {
  switch (cropId) {
    case 'paddy':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect width="48" height="48" rx="12" fill="#E8F3EC" />
          <path d="M24 38V14" stroke="#156E3E" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M24 14C20 12 16 14 14 18C18 19 22 17 24 14Z" fill="#D97706" />
          <path d="M24 20C28 18 32 20 34 24C30 25 26 23 24 20Z" fill="#D97706" />
          <path d="M24 27C19 25 15 27 13 31C17 32 22 30 24 27Z" fill="#156E3E" />
          <path d="M24 32C29 30 33 32 35 36C31 37 26 35 24 32Z" fill="#156E3E" />
        </svg>
      );
    case 'wheat':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect width="48" height="48" rx="12" fill="#FEF3C7" />
          <path d="M24 39V12" stroke="#92400E" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="20" cy="16" rx="3" ry="5" transform="rotate(-25 20 16)" fill="#D97706" />
          <ellipse cx="28" cy="16" rx="3" ry="5" transform="rotate(25 28 16)" fill="#D97706" />
          <ellipse cx="20" cy="24" rx="3" ry="5" transform="rotate(-25 20 24)" fill="#B45309" />
          <ellipse cx="28" cy="24" rx="3" ry="5" transform="rotate(25 28 24)" fill="#B45309" />
          <ellipse cx="24" cy="10" rx="2.5" ry="4" fill="#F59E0B" />
        </svg>
      );
    case 'maize':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect width="48" height="48" rx="12" fill="#FEF9C3" />
          <rect x="19" y="12" width="10" height="22" rx="5" fill="#EAB308" />
          <path d="M19 22C14 24 13 32 18 36C20 32 20 27 19 22Z" fill="#15803D" />
          <path d="M29 22C34 24 35 32 30 36C28 32 28 27 29 22Z" fill="#15803D" />
          <path d="M21 17H27M21 21H27M21 25H27" stroke="#A16207" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'potato':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect width="48" height="48" rx="12" fill="#F3EDE4" />
          <path d="M13 27C13 20 19 16 26 17C33 18 36 23 35 29C34 34 28 36 21 35C16 34 13 31 13 27Z" fill="#B48A5A" />
          <circle cx="21" cy="23" r="1.4" fill="#6F4E2B" />
          <circle cx="28" cy="27" r="1.4" fill="#6F4E2B" />
          <circle cx="23" cy="30" r="1.2" fill="#6F4E2B" />
          <path d="M25 16C25 12 28 10 31 11" stroke="#156E3E" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'litchi':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect width="48" height="48" rx="12" fill="#FEE2E2" />
          <path d="M24 10V17" stroke="#156E3E" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M24 14C28 12 33 13 35 16C31 18 27 17 24 14Z" fill="#156E3E" />
          <circle cx="24" cy="27" r="10" fill="#DC2626" />
          <circle cx="21" cy="24" r="1.2" fill="#FCA5A5" />
          <circle cx="26" cy="25" r="1.2" fill="#FCA5A5" />
          <circle cx="23" cy="29" r="1.2" fill="#FCA5A5" />
          <circle cx="27" cy="30" r="1.2" fill="#FCA5A5" />
        </svg>
      );
    case 'lentil':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect width="48" height="48" rx="12" fill="#FFEDD5" />
          <path d="M15 32C15 21 21 15 33 14C33 25 27 32 15 32Z" fill="#15803D" fillOpacity="0.2" stroke="#156E3E" strokeWidth="2" />
          <circle cx="21" cy="26" r="3" fill="#C2410C" />
          <circle cx="26" cy="21" r="3" fill="#C2410C" />
        </svg>
      );
    case 'mustard':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect width="48" height="48" rx="12" fill="#FEF3C7" />
          <path d="M24 38V21" stroke="#156E3E" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="24" cy="14" r="3.5" fill="#EAB308" />
          <circle cx="18" cy="19" r="3.5" fill="#FACC15" />
          <circle cx="30" cy="19" r="3.5" fill="#FACC15" />
          <circle cx="24" cy="21" r="2.5" fill="#A16207" />
        </svg>
      );
  }
};
