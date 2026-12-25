/** Every component, in the states worth comparing. */

import {
  GlassButton,
  GlassColorPicker,
  GlassContextMenu,
  GlassContextMenuTrigger,
  GlassDatePicker,
  GlassGroup,
  GlassMenu,
  GlassMenuHeading,
  GlassMenuItem,
  GlassMenuPopup,
  GlassMenuSeparator,
  GlassMenuSubmenu,
  GlassMenuSubmenuPopup,
  GlassMenuSubmenuTrigger,
  GlassMenuTrigger,
  GlassPad,
  GlassProgressiveBlur,
  GlassSegmented,
  GlassSegmentedItem,
  GlassSlider,
  GlassSurface,
  GlassSwitch,
  GlassTab,
  GlassTabBar,
  GlassTimePicker,
  GlassToolbar,
  GlassToolbarButton,
  GlassToolbarSeparator,
  GlassToolbarSpacer,
} from "@BriitneySpears/liquid-glass/react";
import { useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { ActivityIndicatorDemo, AlertDemo } from "./feedbackDemos";
import { Icon } from "./icon";
import type { IconName } from "./icon";
import { PickerViewDemo } from "./pickerViewDemo";

type Component = (look: { tint?: string | undefined }) => ReactNode;

const Buttons: Component = ({ tint }) => (
  <div className="row">
    <GlassButton tint={tint}>Continue</GlassButton>
    <GlassButton tint={tint} className="round" aria-label="Add">
      <Icon name="plus" />
    </GlassButton>
    <GlassButton tint={tint} disabled>
      Disabled
    </GlassButton>
  </div>
);

const Group: Component = ({ tint }) => (
  <GlassGroup spacing={14} tint={tint} className="row">
    {(["heart", "star", "share"] as const).map((name) => (
      <GlassButton key={name} className="round" aria-label={name}>
        <Icon name={name} />
      </GlassButton>
    ))}
  </GlassGroup>
);

const Tool = ({ name }: { name: IconName }) => (
  <GlassToolbarButton aria-label={name}>
    <Icon name={name} />
  </GlassToolbarButton>
);

const Toolbar: Component = ({ tint }) => (
  <GlassToolbar aria-label="Toolbar" tint={tint}>
    <Tool name="heart" />
    <Tool name="star" />
    <GlassToolbarSeparator />
    <Tool name="share" />
    <GlassToolbarSpacer />
    <GlassMenu>
      <GlassMenuTrigger render={<GlassToolbarButton />} aria-label="More">
        <Icon name="dots" />
      </GlassMenuTrigger>
      <GlassMenuPopup aria-label="More">
        <Rows />
      </GlassMenuPopup>
    </GlassMenu>
  </GlassToolbar>
);

const TabBar: Component = ({ tint }) => (
  <GlassGroup spacing={6} tint={tint} className="tabs">
    <GlassTabBar defaultValue="heart" aria-label="Tabs">
      <GlassTab value="heart" label="Loved" icon={<Icon name="heart" />} />
      <GlassTab value="star" label="Starred" icon={<Icon name="star" />} />
      <GlassTab value="copy" label="Copies" icon={<Icon name="copy" />} />
    </GlassTabBar>
    <GlassButton className="round search" aria-label="Search">
      <Icon name="search" />
    </GlassButton>
  </GlassGroup>
);

const Segments: Component = () => (
  <GlassSegmented glass defaultValue="Week" aria-label="Period">
    {["Day", "Week", "Month", "Year"].map((name) => (
      <GlassSegmentedItem key={name} value={name}>
        {name}
      </GlassSegmentedItem>
    ))}
  </GlassSegmented>
);

const Switches: Component = ({ tint }) => (
  <div className="row">
    <GlassSwitch aria-label="On" defaultChecked tint={tint} />
    <GlassSwitch aria-label="Off" tint={tint} />
    <GlassSwitch aria-label="Disabled" disabled />
  </div>
);

const Sliders: Component = ({ tint }) => (
  <div className="sliders">
    <GlassSlider defaultValue={40} tint={tint} aria-label="Any value" />
    <GlassSlider defaultValue={2} max={5} ticks tint={tint} aria-label="In steps" />
  </div>
);

const Pad: Component = () => {
  const [at, setAt] = useState({ x: 0.3, y: 0.4 });
  return <GlassPad className="pad" value={at} onValueChange={setAt} aria-label="Colour" />;
};

const Rows = () => (
  <>
    <GlassMenuItem icon={<Icon name="share" />}>Share</GlassMenuItem>
    <GlassMenuItem icon={<Icon name="star" />} detail="Shows it first">
      Favourite
    </GlassMenuItem>
    <GlassMenuSubmenu>
      <GlassMenuSubmenuTrigger icon={<Icon name="plus" />}>Add to</GlassMenuSubmenuTrigger>
      <GlassMenuSubmenuPopup>
        {["Library", "Reading List", "New Album"].map((name, index) => (
          <GlassMenuItem key={name} checked={index === 0}>
            {name}
          </GlassMenuItem>
        ))}
      </GlassMenuSubmenuPopup>
    </GlassMenuSubmenu>
    <GlassMenuSeparator />
    <GlassMenuItem icon={<Icon name="trash" />} destructive>
      Delete
    </GlassMenuItem>
  </>
);

const Menus: Component = ({ tint }) => {
  const [sort, setSort] = useState("Name");
  return (
    <div className="row">
      <GlassMenu>
        <GlassMenuTrigger tint={tint} className="round" aria-label="More">
          <Icon name="dots" />
        </GlassMenuTrigger>
        <GlassMenuPopup aria-label="More">
          <Rows />
        </GlassMenuPopup>
      </GlassMenu>
      <GlassMenu>
        <GlassMenuTrigger tint={tint}>Sort by {sort}</GlassMenuTrigger>
        <GlassMenuPopup aria-label="Sort">
          <GlassMenuHeading>Sort by</GlassMenuHeading>
          {["Name", "Date", "Size"].map((name) => (
            <GlassMenuItem key={name} checked={name === sort} onSelect={() => setSort(name)}>
              {name}
            </GlassMenuItem>
          ))}
        </GlassMenuPopup>
      </GlassMenu>
    </div>
  );
};

const ContextMenu: Component = () => (
  <GlassContextMenu>
    <GlassContextMenuTrigger className="area">Right-click, or hold</GlassContextMenuTrigger>
    <GlassMenuPopup aria-label="Actions">
      <Rows />
    </GlassMenuPopup>
  </GlassContextMenu>
);

/** Small glass is a button, large glass a menu: frost, bend and shadow change with its shorter side. */
const Surfaces: Component = ({ tint }) => (
  <div className="row">
    {[
      [28, 28],
      [44, 44],
      [120, 44],
      [96, 96],
      [240, 96],
      [300, 220],
    ].map(([width, height]) => (
      <GlassSurface
        key={`${width} ${height}`}
        interactive
        tint={tint}
        radius={height! > 64 ? 32 : "capsule"}
        className="surface"
        style={{ width, height }}
      >
        {width! > 44 && `${width} × ${height}`}
      </GlassSurface>
    ))}
  </div>
);

const Overlays: Component = ({ tint }) => {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <div className="row">
      <GlassButton tint={tint} onClick={() => dialog.current!.showModal()}>
        Dialog
      </GlassButton>
      <GlassButton tint={tint} popoverTarget="popover">
        Popover
      </GlassButton>
      <dialog ref={dialog} onClick={() => dialog.current!.close()}>
        <GlassSurface radius={32} className="surface sheet">
          Click to close
        </GlassSurface>
      </dialog>
      <div id="popover" popover="auto">
        <GlassSurface radius={32} className="surface sheet">
          Click beside it to close
        </GlassSurface>
      </div>
    </div>
  );
};

const ColorPicker: Component = ({ tint }) => {
  const [color, setColor] = useState("#0088ff");
  return <GlassColorPicker value={color} onValueChange={setColor} tint={tint ?? color} />;
};

const DatePicker: Component = ({ tint }) => {
  const [date, setDate] = useState(() => new Date());
  return <GlassDatePicker value={date} onValueChange={setDate} tint={tint} />;
};

const TimePicker: Component = ({ tint }) => {
  const [hour, setHour] = useState(14);
  const [minute, setMinute] = useState(30);
  const [format, setFormat] = useState<"24h" | "12h">("24h");
  const formatted =
    format === "24h"
      ? `${pad2(hour)}:${pad2(minute)}`
      : `${hour % 12 === 0 ? 12 : hour % 12}:${pad2(minute)} ${hour >= 12 ? "PM" : "AM"}`;

  return (
    <GlassSurface radius={30} tint={tint} className="lab-time-card">
      <div className="lab-time-head">
        <span className="lab-time-value">{formatted}</span>
        <GlassSegmented
          value={format}
          onValueChange={(next) => setFormat(next as "24h" | "12h")}
          aria-label="Time format"
        >
          <GlassSegmentedItem value="24h">24h</GlassSegmentedItem>
          <GlassSegmentedItem value="12h">12h</GlassSegmentedItem>
        </GlassSegmented>
      </div>
      <GlassTimePicker
        surface={false}
        hour={hour}
        minute={minute}
        format={format}
        onTimeChange={(nextH, nextM) => {
          setHour(nextH);
          setMinute(nextM);
        }}
      />
    </GlassSurface>
  );
};

const eventColorNames: Record<string, string> = {
  "#0088ff": "Blue",
  "#af52de": "Purple",
  "#ff2d55": "Pink",
  "#ff3b30": "Red",
  "#ff9500": "Orange",
  "#ffcc00": "Yellow",
  "#34c759": "Green",
  "#00c7be": "Teal",
};

const shortMonths = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const pad2 = (value: number) => String(value).padStart(2, "0");

function SheetDrawer({
  open,
  sep = true,
  children,
}: {
  readonly open: boolean;
  readonly sep?: boolean | undefined;
  readonly children: ReactNode;
}) {
  return (
    <div className="sheet-drawer" data-open={open}>
      <div className="sheet-drawer-clip" inert={!open || undefined}>
        {sep && <div className="sheet-sep" aria-hidden="true" />}
        {children}
      </div>
    </div>
  );
}

const FormSheet: Component = ({ tint }) => {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const [phase, setPhase] = useState<"closed" | "opening" | "open" | "closing">("closed");
  const [compact, setCompact] = useState(() => matchMedia("(max-width: 700px)").matches);

  const [title, setTitle] = useState("Design Review");
  const [location, setLocation] = useState("Cupertino");
  const [calendar, setCalendar] = useState("Work");
  const [eventColor, setEventColor] = useState("#0088ff");
  const [selectedDate, setSelectedDate] = useState(() => new Date());

  const [allDay, setAllDay] = useState(false);
  const [hour, setHour] = useState(14);
  const [minute, setMinute] = useState(30);
  const [activePicker, setActivePicker] = useState<"color" | "date" | "time" | null>(null);

  const [alert, setAlert] = useState(15);
  const [notes, setNotes] = useState("");
  const [saved, setSaved] = useState<{ label: string; color: string } | null>(null);

  const accent = tint ?? eventColor;

  const openSheet = () => {
    window.clearTimeout(closeTimer.current);
    const el = dialog.current;
    if (!el) return;
    if (!el.open) el.showModal();
    setPhase("opening");
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setPhase("open"));
    });
  };

  const closeSheet = () => {
    const el = dialog.current;
    if (!el?.open || phase === "closing") return;
    setPhase("closing");
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => {
      if (el.open) el.close();
      setPhase("closed");
    }, 520);
  };

  useLayoutEffect(() => {
    const media = matchMedia("(max-width: 700px)");
    const sync = () => setCompact(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useLayoutEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const formattedDate = `${selectedDate.getDate()} ${shortMonths[selectedDate.getMonth()]} ${selectedDate.getFullYear()}`;
  const formattedTime = `${pad2(hour)}:${pad2(minute)}`;
  const activeColorName =
    eventColorNames[eventColor.toLowerCase()] ?? eventColor.toUpperCase();

  return (
    <div className="row">
      <GlassButton tint={tint} onClick={openSheet}>
        New Event
      </GlassButton>
      {saved && (
        <span className="saved-note sheet-saved">
          <span className="sheet-saved-dot" style={{ background: saved.color }} />
          {saved.label}
        </span>
      )}
      <dialog
        ref={dialog}
        className="form-sheet-dialog"
        data-phase={phase}
        aria-labelledby="form-sheet-title"
        style={{ "--event-accent": accent } as CSSProperties}
        onCancel={(event) => {
          event.preventDefault();
          closeSheet();
        }}
        onClick={(event) => {
          if (event.target === dialog.current) closeSheet();
        }}
      >
        <GlassSurface
          radius={compact ? [34, 34, 0, 0] : 34}
          tint={tint}
          className="form-sheet"
        >
          <span className="sheet-grabber" aria-hidden="true" />
          <header className="form-sheet-header">
            <GlassButton className="round" aria-label="Cancel" onClick={closeSheet}>
              <Icon name="close" />
            </GlassButton>
            <h2 id="form-sheet-title" className="form-sheet-title">
              New Event
            </h2>
            <GlassButton
              type="submit"
              form="form-sheet-form"
              className="round"
              tint={accent}
              aria-label="Done"
            >
              <Icon name="check" />
            </GlassButton>
          </header>
          <div className="form-sheet-clip">
            <form
              id="form-sheet-form"
              className="form-sheet-body"
              onSubmit={(event) => {
                event.preventDefault();
                const when = allDay
                  ? `${formattedDate}, All-day`
                  : `${formattedDate}, ${formattedTime}`;
                setSaved({
                  label: `${title.trim() || "Untitled"} • ${when} (${calendar})`,
                  color: accent,
                });
                closeSheet();
              }}
            >
              <div className="sheet-group">
                <input
                  type="text"
                  className="sheet-input"
                  placeholder="Title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                />
                <SheetDrawer open={calendar !== "Personal"}>
                  <input
                    type="text"
                    className="sheet-input"
                    placeholder="Location or Video Call"
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                  />
                </SheetDrawer>
              </div>

              <div className="sheet-group">
                <div className="sheet-row">
                  <span>Color</span>
                  <button
                    type="button"
                    className="sheet-value-pill sheet-saved"
                    data-active={activePicker === "color"}
                    onClick={() =>
                      setActivePicker((prev) => (prev === "color" ? null : "color"))
                    }
                  >
                    <span className="sheet-saved-dot" style={{ background: eventColor }} />
                    {activeColorName}
                  </button>
                </div>
                <SheetDrawer open={activePicker === "color"}>
                  <div className="sheet-picker-panel">
                    <GlassColorPicker
                      surface={false}
                      value={eventColor}
                      onValueChange={setEventColor}
                      className="sheet-picker-fill"
                    />
                  </div>
                </SheetDrawer>
              </div>

              <div className="sheet-group">
                <div className="sheet-row">
                  <span>All-day</span>
                  <GlassSwitch
                    checked={allDay}
                    onCheckedChange={(checked) => {
                      setAllDay(checked);
                      if (checked && activePicker === "time") setActivePicker(null);
                    }}
                    tint={accent}
                  />
                </div>
                <div className="sheet-row sheet-sep">
                  <span>Date</span>
                  <button
                    type="button"
                    className="sheet-value-pill"
                    data-active={activePicker === "date"}
                    onClick={() =>
                      setActivePicker((prev) => (prev === "date" ? null : "date"))
                    }
                  >
                    {formattedDate}
                  </button>
                </div>
                <SheetDrawer open={activePicker === "date"}>
                  <div className="sheet-picker-panel">
                    <GlassDatePicker
                      surface={false}
                      tint={accent}
                      value={selectedDate}
                      onValueChange={setSelectedDate}
                      className="sheet-picker-fill"
                    />
                  </div>
                </SheetDrawer>
                <SheetDrawer open={!allDay}>
                  <div className="sheet-row">
                    <span>Time</span>
                    <button
                      type="button"
                      className="sheet-value-pill"
                      data-active={activePicker === "time"}
                      onClick={() =>
                        setActivePicker((prev) => (prev === "time" ? null : "time"))
                      }
                    >
                      {formattedTime}
                    </button>
                  </div>
                  <SheetDrawer open={!allDay && activePicker === "time"}>
                    <div className="sheet-picker-panel sheet-picker-center">
                      <GlassTimePicker
                        surface={false}
                        hour={hour}
                        minute={minute}
                        onTimeChange={(nextH, nextM) => {
                          setHour(nextH);
                          setMinute(nextM);
                        }}
                      />
                    </div>
                  </SheetDrawer>
                </SheetDrawer>
              </div>

              <div className="sheet-group">
                <div className="sheet-row">
                  <span>Calendar</span>
                  <GlassSegmented
                    value={calendar}
                    onValueChange={setCalendar}
                    aria-label="Calendar"
                  >
                    {["Personal", "Work", "Shared"].map((name) => (
                      <GlassSegmentedItem key={name} value={name}>
                        {name}
                      </GlassSegmentedItem>
                    ))}
                  </GlassSegmented>
                </div>
                <SheetDrawer open={!allDay}>
                  <div className="sheet-row sheet-row-stack">
                    <div className="sheet-row-head">
                      <span>Alert</span>
                      <span className="sheet-muted">
                        {alert === 0 ? "At time of event" : `${alert} min before`}
                      </span>
                    </div>
                    <GlassSlider
                      value={alert}
                      onValueChange={setAlert}
                      min={0}
                      max={60}
                      step={15}
                      ticks
                      tint={accent}
                      aria-label="Alert minutes"
                    />
                  </div>
                </SheetDrawer>
                <SheetDrawer open={calendar === "Shared"}>
                  <div className="sheet-row">
                    <span>Invitees</span>
                    <span className="sheet-muted">Design Team (4)</span>
                  </div>
                </SheetDrawer>
              </div>
              <div className="sheet-group">
                <textarea
                  rows={calendar === "Personal" ? 2 : 3}
                  className="sheet-input sheet-textarea"
                  placeholder="Notes"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                />
              </div>
            </form>
          </div>
        </GlassSurface>
      </dialog>
    </div>
  );
};

const PickerView: Component = ({ tint }) => <PickerViewDemo tint={tint} />;

const AlertComp: Component = ({ tint }) => <AlertDemo tint={tint} />;

const ActivityIndicatorComp: Component = ({ tint }) => <ActivityIndicatorDemo tint={tint} />;

const EdgeBlur: Component = () => <GlassProgressiveBlur className="edges" top={160} bottom={160} />;

const each: Record<string, Component> = {
  Button: Buttons,
  Group,
  Toolbar,
  "Tab bar": TabBar,
  Segments,
  Switch: Switches,
  Slider: Sliders,
  Pad,
  Menu: Menus,
  "Context menu": ContextMenu,
  Surface: Surfaces,
  Overlay: Overlays,
  Alert: AlertComp,
  "Activity indicator": ActivityIndicatorComp,
  "Color picker": ColorPicker,
  "Date picker": DatePicker,
  "Time picker": TimePicker,
  "Picker view": PickerView,
  "Form sheet": FormSheet,
};

const Everything: Component = (look) =>
  Object.entries(each).map(([name, Each]) => <Each key={name} {...look} />);

export const components: Record<string, Component> = {
  Everything,
  ...each,
  "Edge blur": EdgeBlur,
};
