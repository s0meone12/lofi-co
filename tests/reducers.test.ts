import { describe, expect, it } from "vitest";
import rainReducer from "../src/store/reducers/rainReducer";
import { SET_RAIN } from "../src/store/types/actionType";

describe("rainReducer", () => {
  it("applies the new volume immediately, including zero", () => {
    const raining = rainReducer(undefined, { type: SET_RAIN, rainMode: "rain", rainValue: 40 });
    expect(raining).toEqual({ rainMode: "rain", rainValue: 40 });

    const clear = rainReducer(raining, { type: SET_RAIN, rainMode: "clear", rainValue: 0 });
    expect(clear).toEqual({ rainMode: "clear", rainValue: 0 });
  });
});
