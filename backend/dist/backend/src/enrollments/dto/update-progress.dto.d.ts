export declare enum ProgressStatus {
    STARTED = "started",
    IN_PROGRESS = "in_progress",
    COMPLETED = "completed"
}
export declare class UpdateProgressDto {
    progress?: number;
    status?: ProgressStatus;
}
