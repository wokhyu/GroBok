import assert from "node:assert/strict";
import { test } from "node:test";
import { kyUrl } from "../src/lib/kySigV4.ts";

// Ví dụ chuẩn trong tài liệu AWS về "Authenticating Requests: Using Query
// Parameters". Cùng đầu vào phải ra đúng chữ ký này, không thì phần ký sai.
const VI_DU = {
  phuongThuc: "GET" as const,
  host: "examplebucket.s3.amazonaws.com",
  duongDan: "/test.txt",
  accessKeyId: "AKIAIOSFODNN7EXAMPLE",
  secretAccessKey: "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY",
  hanGiay: 86400,
  luc: Date.UTC(2013, 4, 24, 0, 0, 0),
  vung: "us-east-1",
};

test("khớp ví dụ chuẩn của AWS", async () => {
  const url = await kyUrl(VI_DU);
  assert.match(
    url,
    /X-Amz-Signature=aeeed9bbccd4d02ee5c0109b86d86835f995330da4c265957d157751f604d404$/,
  );
});

test("URL chứa đủ năm tham số bắt buộc", async () => {
  const url = new URL(await kyUrl(VI_DU));
  assert.equal(url.searchParams.get("X-Amz-Algorithm"), "AWS4-HMAC-SHA256");
  assert.equal(
    url.searchParams.get("X-Amz-Credential"),
    "AKIAIOSFODNN7EXAMPLE/20130524/us-east-1/s3/aws4_request",
  );
  assert.equal(url.searchParams.get("X-Amz-Date"), "20130524T000000Z");
  assert.equal(url.searchParams.get("X-Amz-Expires"), "86400");
  assert.equal(url.searchParams.get("X-Amz-SignedHeaders"), "host");
});

test("đổi phương thức hoặc đường dẫn thì chữ ký đổi theo", async () => {
  const a = await kyUrl(VI_DU);
  const b = await kyUrl({ ...VI_DU, phuongThuc: "PUT" });
  const c = await kyUrl({ ...VI_DU, duongDan: "/test2.txt" });
  assert.notEqual(a, b);
  assert.notEqual(a, c);
});

test("đường dẫn nhiều đoạn giữ nguyên gạch chéo", async () => {
  const url = await kyUrl({ ...VI_DU, duongDan: "/grobok-sach/sach/ab/cd ef.epub" });
  assert.ok(url.includes("/grobok-sach/sach/ab/cd%20ef.epub?"));
});
