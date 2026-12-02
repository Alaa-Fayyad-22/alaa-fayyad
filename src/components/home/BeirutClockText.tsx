import { memo, type CSSProperties } from 'react';
import { useBeirutClock } from './useBeirutClock';

type Props = {
  /** Class / style for the <b> holding the time. */
  timeClassName?: string;
  timeStyle?: CSSProperties;
  /** When set, the date is rendered after the time in a <span> with this class. */
  dateClassName?: string;
};

/**
 * The only part of the page that ticks every second. Memoized and owning the
 * clock state, so a tick re-renders this <b> (+ <span>) and nothing around it.
 */
function BeirutClockText({ timeClassName, timeStyle, dateClassName }: Props) {
  const { time, date } = useBeirutClock();
  return (
    <>
      <b className={timeClassName} style={timeStyle}>
        {time}
      </b>
      {dateClassName !== undefined && <span className={dateClassName}>{date}</span>}
    </>
  );
}

export default memo(BeirutClockText);
