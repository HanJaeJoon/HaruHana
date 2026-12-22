/** 시각 입력 칸의 값을 'HH:mm' 꼴로 다듬는다. 숫자만 남기고 4자리까지, 3번째 숫자부터 쌍점을 끼운다. */
export function formatTimeInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}:${digits.slice(2)}` : digits;
}
