import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NavigationService } from './navigation.service';
import { Navigation } from '../../entities/navigation.entity';

describe('NavigationService', () => {
  let service: NavigationService;
  let repository: Repository<Navigation>;

  const mockNavigation: Navigation = {
    id: '1',
    title: 'Books',
    slug: 'books',
    url: 'https://www.worldofbooks.com/books',
    last_scraped_at: new Date(),
    categories: [],
    created_at: new Date(),
    updated_at: new Date(),
  };

  const mockRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NavigationService,
        {
          provide: getRepositoryToken(Navigation),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<NavigationService>(NavigationService);
    repository = module.get<Repository<Navigation>>(getRepositoryToken(Navigation));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of navigation items', async () => {
      const mockNavigations = [mockNavigation];
      mockRepository.find.mockResolvedValue(mockNavigations);

      const result = await service.findAll();

      expect(result).toEqual(mockNavigations);
      expect(mockRepository.find).toHaveBeenCalledWith({
        order: { created_at: 'ASC' },
      });
    });
  });

  describe('findOne', () => {
    it('should return a navigation item by id', async () => {
      mockRepository.findOne.mockResolvedValue(mockNavigation);

      const result = await service.findOne('1');

      expect(result).toEqual(mockNavigation);
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
        relations: ['categories'],
      });
    });

    it('should throw NotFoundException if navigation not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('999')).rejects.toThrow();
    });
  });
});

