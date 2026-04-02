import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export type Time = bigint;
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface Type__1 {
    id: string;
    customerName: string;
    status: Type;
    paymentMethod: Type__2;
    userId: Principal;
    timestamp: Time;
    amount: bigint;
}
export interface UserProfile {
    name: string;
}
export enum Type {
    pending = "pending",
    success = "success",
    processing = "processing",
    failed = "failed"
}
export enum Type__2 {
    upi = "upi",
    creditCard = "creditCard",
    googlePay = "googlePay",
    debitCard = "debitCard"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createApiKey(): Promise<Uint8Array>;
    createTransaction(customerName: string, amount: bigint, paymentMethod: Type__2, userId: Principal): Promise<string>;
    deleteTransaction(transactionId: string): Promise<void>;
    getAllTransactionsSortedByTime(): Promise<Array<Type__1>>;
    getApiKey(): Promise<Uint8Array>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getTodaysTransactionCount(): Promise<bigint>;
    getTransactionCount(): Promise<bigint>;
    getTransactionsByCustomer(customerName: string): Promise<Array<Type__1>>;
    getTransactionsByStatus(status: Type): Promise<Array<Type__1>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getWeeklyAnalytics(): Promise<Array<bigint>>;
    isCallerAdmin(): Promise<boolean>;
    processPayment(transactionId: string): Promise<Type>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateTransactionStatus(transactionId: string, status: Type): Promise<void>;
}
