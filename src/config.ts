/** public/assets 아래 그림 주소(파일을 그냥 열어도 맞게 상대 경로) */
export function asset(path: string): string {
  return `./assets/${path}`;
}
