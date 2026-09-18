# GlassField

The form field wrapper: label, slotted control, helper text and error
display in one consistent layout. Every control in a form is wrapped in one.

## Markup

```html
<div class="glass-field">
  <label for="email" class="glass-field-label">
    Email
    <span class="glass-field-required" aria-label="required" title="Required">*</span>
  </label>
  <div class="glass-field-input">
    <!-- the control -->
  </div>
  <div id="email-helper" class="glass-field-helper">Used only for follow-up</div>
</div>
```

In the error state the wrapper takes `glass-field--error`, the helper element
takes `role="alert"`, and its text is replaced by the message.

## Accessibility

Three things are load-bearing and easy to drop:

- `for` on the label must match the control's `id`. The field takes
  `htmlFor` and the control defaults its `id` to its `name`, so they line up
  as long as both are given the same value.
- The required asterisk carries `aria-label="required"`. Setting `required`
  on the field is visual; the control itself still needs the `required`
  attribute.
- The error message carries `role="alert"`, so it is announced when it
  appears. The same element serves as helper text and as error text, which is
  why the colour switches from the parent rather than from its own class.

## What the consumer provides

The control, placed in `.glass-field-input`. GlassField supplies the label
style, the 8px vertical rhythm, the asterisk and the helper and error slot.
It does not style the control.

## Rules

- The label is uppercase Geist at 12px with `tracking-widest`, sitting at
  `color-fg-muted` so it recedes behind the value it names. Never set
  uppercase without the tracking.
- The asterisk is amber, `rgba(220, 170, 90, 0.95)`, not red. An asterisk is
  not an error.
- Helper text and error text are the same element. Do not add a second one.
