import Tesseract from 'tesseract.js';

export interface OCRResult {
    plateNumber: string;
    confidence: number;
}

export const scanLicensePlate = async (base64Data: string): Promise<OCRResult> => {
    try {
        const worker = await Tesseract.createWorker('eng');

        // Tesseract expects an image source (url, blob, etc)
        const imageSrc = `data:image/jpeg;base64,${base64Data}`;

        const { data: { text, confidence } } = await worker.recognize(imageSrc);

        await worker.terminate();

        // Clean up text: only keep alphanumeric, remove whitespace
        const cleanText = text.replace(/[^A-Z0-9]/g, '').trim();

        console.log('OCR Raw:', text, 'Clean:', cleanText, 'Confidence:', confidence);

        return {
            plateNumber: cleanText,
            confidence: confidence
        };
    } catch (error) {
        console.error("OCR Error:", error);
        return { plateNumber: '', confidence: 0 };
    }
};
