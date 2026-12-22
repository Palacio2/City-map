import { ParserProvider } from '../context/ParserProvider';
import ParserTabContent from './ParserTabContent';

export default function ParserTab() {
    return (
        <ParserProvider>
            <ParserTabContent />
        </ParserProvider>
    );
}
