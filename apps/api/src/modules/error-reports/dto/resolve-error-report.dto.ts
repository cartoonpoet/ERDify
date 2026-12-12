import { IsIn, IsNotEmpty, IsOptional, IsString } from "class-validator";
import type { ErrorType } from "@erdify/db";

export const ERROR_TYPES: readonly ErrorType[] = ["5xx", "network", "403", "404"];

export class ResolveErrorReportDto {
  @IsString()
  @IsNotEmpty()
  path!: string;

  @IsIn(ERROR_TYPES)
  errorType!: ErrorType;

  @IsOptional()
  @IsString()
  note?: string;
}
