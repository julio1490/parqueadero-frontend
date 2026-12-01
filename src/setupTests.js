import '@testing-library/jest-dom';
import { TextEncoder, TextDecoder } from 'node:util';

// react-router necesita TextEncoder/TextDecoder dentro de jsdom
globalThis.TextEncoder = TextEncoder;
globalThis.TextDecoder = TextDecoder;
