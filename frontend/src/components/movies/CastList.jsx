import { Link } from 'react-router-dom';

const CastList = ({ cast }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
      {cast.map((person) => (
        <div key={person.id} className="text-center">
          <Link to={`/person/${person.id}`} className="block">
            <div className="aspect-square rounded-full overflow-hidden mb-3 mx-auto">
              <img
                src={
                  person.profile_path
                    ? `https://image.tmdb.org/t/p/w300${person.profile_path}`
                    : '/placeholder-person.jpg'
                }
                alt={person.name}
                className="w-full h-full object-cover"
              />
            </div>
            <h3 className="font-semibold">{person.name}</h3>
            <p className="text-sm text-gray-400">{person.character}</p>
          </Link>
        </div>
      ))}
    </div>
  );
};

export default CastList;