const Title = ({ text1, text2, className = "" }) => {
  return (
    <div className={`inline-flex gap-3 items-center ${className}`}>
      <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold">
        <span className="text-gray-500">{text1}</span>
        <span className="text-gray-800 ml-2">{text2}</span>
      </h2>
      <div className="flex-1 h-[2px] bg-gradient-to-r from-gray-300 to-transparent"></div>
    </div>
  );
};

export default Title;
