const SearchFullText = () => {
  return (
    <form className="search-full-text">
      <input
        type="text"
        className="search-full-text__input"
        placeholder="Søg"
      />
      <input type="image" src="icons/basic/icon-search.svg" alt="Søg" />
    </form>
  );
};

export default SearchFullText;
