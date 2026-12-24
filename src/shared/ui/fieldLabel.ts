import { createContext } from 'react';

/** The id of the label of a form group, so that every control inside is announced with it. */
export const FieldLabelContext = createContext<string | undefined>(undefined);
