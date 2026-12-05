import { Pipe, PipeTransform } from '@angular/core';
import { formatDisplayDate } from '../utils/date-format';

@Pipe({
  name: 'dateDisplay',
  standalone: true
})
export class DateDisplayPipe implements PipeTransform {
  transform(value: string | Date | null | undefined, withTime = false): string {
    return formatDisplayDate(value, { withTime });
  }
}
