class Period {
  constructor({ annee, mois }) {
    if (mois < 1 || mois > 12) throw new Error('Mois invalide');
    this.annee = annee;
    this.mois = mois;
  }

  toString() {
    return `${this.annee}-${String(this.mois).padStart(2, '0')}`;
  }

  debut() {
    return new Date(this.annee, this.mois - 1, 1);
  }

  fin() {
    return new Date(this.annee, this.mois, 0);
  }
}

module.exports = Period;
