import type { IconType } from 'react-icons';

export interface DataSource {
  title: string;
  items: string[];
}

export interface TextSection {
  title: string;
  text: string;
}

export interface FeatureItem extends TextSection {
  icon: IconType;
}
