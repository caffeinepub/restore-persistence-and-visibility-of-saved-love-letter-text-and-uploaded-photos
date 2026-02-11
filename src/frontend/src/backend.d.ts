import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface LoveLetter {
    title: string;
    message: string;
    subtitle: string;
}
export interface Memory {
    id: string;
    caption: string;
    image: ExternalBlob;
}
export interface Reason {
    id: string;
    icon: string;
    text: string;
}
export interface backendInterface {
    addReason(id: string, text: string, icon: string): Promise<void>;
    deleteAllMemories(): Promise<void>;
    getAllMemories(): Promise<Array<Memory>>;
    getAllReasons(): Promise<Array<Reason>>;
    getAllReasonsByIcon(): Promise<Array<Reason>>;
    getLoveLetter(): Promise<LoveLetter>;
    getMemory(id: string): Promise<Memory>;
    getReason(id: string): Promise<Reason>;
    setLoveLetter(newTitle: string, newSubtitle: string, newValue: string): Promise<void>;
    updateReason(id: string, newText: string, newIcon: string): Promise<void>;
    uploadMemory(id: string, blob: ExternalBlob, caption: string): Promise<void>;
}
