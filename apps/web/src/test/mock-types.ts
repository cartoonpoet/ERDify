import type { Mock } from "vitest";

// vitest 4에서 `ReturnType<typeof vi.fn>`이 `Mock<Procedure | Constructable>`로 바뀌어
// 콜백 자리에 넘기거나 직접 호출할 수 없게 됐다. vitest 3 기본값과 같은 타입을 둔다.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyMock = Mock<(...args: any[]) => any>;
