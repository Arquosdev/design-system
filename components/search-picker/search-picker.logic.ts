// Ce que `SearchPicker` montre dans son champ, indépendamment de la plateforme.

/**
 * Le texte du champ : fermé, la valeur retenue ; ouvert, ce qu'on tape. Sans cela, ouvrir le
 * champ effacerait sous les yeux la valeur qu'on venait consulter, ou la garderait et la
 * première frappe s'y collerait (« SEMATICFERMA », vu sur `Combobox` le 04/09/2026).
 */
export function pickerInputText(valueText: string, open: boolean, query: string): string {
  return open ? query : valueText;
}

/** Le filigrane : ouvert sur une valeur retenue, cette valeur, qu'on efface d'une frappe ; sinon l'invite. */
export function pickerPlaceholder(valueText: string, open: boolean, placeholder: string): string {
  return open && valueText ? valueText : placeholder;
}
