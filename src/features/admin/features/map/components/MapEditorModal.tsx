import type { MapEditorModalProps } from '../types';
import MapEditorDialog from './MapEditorDialog';

/** Mounts the dialog only while it is open, so every opening starts from saved data. */
export default function MapEditorModal({ isOpen, ...dialogProps }: MapEditorModalProps) {
    if (!isOpen) return null;
    return <MapEditorDialog key={dialogProps.rowData?.id} {...dialogProps} />;
}
