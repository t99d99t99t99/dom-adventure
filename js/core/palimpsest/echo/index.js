// 이 파일이 들어 있는 폴더 이름이 복원 암호입니다.
const path = new URL(import.meta.url).pathname;
export const restorationWord = decodeURIComponent(path.split("/").at(-2));
