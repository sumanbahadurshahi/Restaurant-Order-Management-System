export const toNepaliNumber = (num) => {
  if (num === null || num === undefined) return '';
  const nepaliDigits = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
  return num.toString().split('').map(char => {
    if (char >= '0' && char <= '9') {
      return nepaliDigits[parseInt(char, 10)];
    }
    return char;
  }).join('');
};
