import { Link } from 'react-router-dom';
import { ROUTES } from '@constants';
import Button from '@components/ui/Button';

const NotFound = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)] p-4 text-center">
      <h1 className="text-9xl font-extrabold text-primary tracking-widest">404</h1>
      <div className="bg-primary px-2 text-sm rounded rotate-12 absolute">
        Page Not Found
      </div>
      <div className="mt-5">
        <p className="text-xl font-medium text-muted-foreground mb-8">
          Sorry, we couldn't find the page you're looking for.
        </p>
        <Link to={ROUTES.HOME}>
          <Button size="lg">Go Back Home</Button>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
