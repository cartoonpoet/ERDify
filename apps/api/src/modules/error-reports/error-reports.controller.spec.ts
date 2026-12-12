import { describe, it, expect, vi } from "vitest";
import { BadRequestException } from "@nestjs/common";
import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";
import type { Repository } from "typeorm";
import type { User } from "@erdify/db";
import type { ErrorReportsService } from "./error-reports.service";
import { ErrorReportsController } from "./error-reports.controller";
import { ResolveErrorReportDto } from "./dto/resolve-error-report.dto";

const makeController = () => {
  const service = { getOccurrences: vi.fn().mockResolvedValue([]), resolve: vi.fn() };
  const userRepo = { findOne: vi.fn().mockResolvedValue({ isAdmin: true }) };
  const controller = new ErrorReportsController(
    service as unknown as ErrorReportsService,
    userRepo as unknown as Repository<User>,
  );
  return { controller, service };
};

const admin = { user: { sub: "admin-1" } };

describe("ErrorReportsController.getOccurrences", () => {
  it("path가 없으면 조회하지 않고 400을 낸다", async () => {
    const { controller, service } = makeController();
    await expect(controller.getOccurrences(admin, "5xx", undefined as unknown as string)).rejects.toThrow(
      BadRequestException,
    );
    expect(service.getOccurrences).not.toHaveBeenCalled();
  });

  it("path가 배열로 오면 조회하지 않고 400을 낸다", async () => {
    const { controller, service } = makeController();
    await expect(controller.getOccurrences(admin, "5xx", ["/a", "/b"] as unknown as string)).rejects.toThrow(
      BadRequestException,
    );
    expect(service.getOccurrences).not.toHaveBeenCalled();
  });

  it("errorType과 path가 있으면 조회한다", async () => {
    const { controller, service } = makeController();
    await controller.getOccurrences(admin, "5xx", "/api/x");
    expect(service.getOccurrences).toHaveBeenCalledWith("5xx", "/api/x");
  });
});

describe("ResolveErrorReportDto", () => {
  const errorsOf = async (body: object) =>
    (await validate(plainToInstance(ResolveErrorReportDto, body))).map((e) => e.property);

  it("path와 errorType이 있으면 통과한다", async () => {
    expect(await errorsOf({ path: "/api/x", errorType: "5xx", note: "fixed" })).toEqual([]);
  });

  it.each([
    [{ errorType: "5xx" }, ["path"]],
    [{ path: "", errorType: "5xx" }, ["path"]],
    [{ path: "/api/x" }, ["errorType"]],
    [{ path: "/api/x", errorType: "500" }, ["errorType"]],
  ])("%o는 %o 검증에 걸린다", async (body, props) => {
    expect(await errorsOf(body)).toEqual(props);
  });
});
