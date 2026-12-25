function BrandMark({ small = false }) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-xl bg-[#c4f06a] text-[#183127] ${
        small ? 'size-9 rounded-lg' : 'size-11'
      }`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" fill="none" className={small ? 'size-5' : 'size-6'}>
        <path
          d="M5 18V7.5h3.2l3.8 5 3.8-5H19V18h-3.1v-5.3L12 17.4l-3.9-4.7V18H5Z"
          fill="currentColor"
        />
      </svg>
    </span>
  )
}

export default BrandMark
