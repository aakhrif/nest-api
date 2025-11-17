import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CreateUserDto } from './dto/create-user.dto';

describe('UsersService', () => {
  let service: UsersService;
  let repo: Repository<User>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useClass: Repository,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    repo = module.get<Repository<User>>(getRepositoryToken(User));
  });

  it('should create a user', async () => {
    const dto: CreateUserDto = { name: 'Alice', email: 'alice@test.com', password: 'secret' };
    jest.spyOn(repo, 'create').mockReturnValue(dto as User);
    jest.spyOn(repo, 'save').mockResolvedValue({ id: 1, ...dto } as User);

    const result = await service.create(dto);
    expect(result).toHaveProperty('id', 1);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
