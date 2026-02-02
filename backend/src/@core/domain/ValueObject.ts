/**
 * Value Object base class
 *
 * Value Objects son objetos inmutables que se identifican por sus propiedades,
 * no por una identidad única. Dos Value Objects con las mismas propiedades
 * son considerados iguales.
 *
 * Ejemplo: Email, Money, Address, etc.
 */
export abstract class ValueObject<T extends object> {
  protected readonly props: T;

  constructor(props: T) {
    this.props = Object.freeze(props);
  }

  public equals(vo?: ValueObject<T>): boolean {
    if (vo === null || vo === undefined) {
      return false;
    }
    if (vo.props === undefined) {
      return false;
    }
    return JSON.stringify(this.props) === JSON.stringify(vo.props);
  }
}
